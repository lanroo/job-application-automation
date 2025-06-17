"""
Utility module for anti-blocking measures.
"""

import random
import time
from typing import Optional, Dict, List
import logging
import yaml
import redis
import requests
from fake_useragent import UserAgent
from selenium import webdriver
from selenium.webdriver.chrome.options import Options
import os
import json

logger = logging.getLogger(__name__)

class AntiBlockManager:
    """Manages anti-blocking strategies."""
    
    def __init__(self, config_path: str = "config/scraping_config.yaml"):
        """Initialize the anti-block manager."""
        with open(config_path, 'r') as f:
            self.config = yaml.safe_load(f)
            
        self.redis_client = redis.Redis(host='localhost', port=6379, db=0)
        self.current_proxy = None
        self.user_agent = UserAgent()
        self.proxy_rotation_time = 0
        
    def get_random_delay(self) -> float:
        """Get a random delay within configured range."""
        min_delay = self.config['global']['delay_range']['min']
        max_delay = self.config['global']['delay_range']['max']
        return random.uniform(min_delay, max_delay)
    
    def get_headers(self) -> Dict[str, str]:
        """Get randomized headers."""
        return {
            'User-Agent': self.user_agent.random,
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate, br',
            'DNT': '1',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
            'Sec-Fetch-Dest': 'document',
            'Sec-Fetch-Mode': 'navigate',
            'Sec-Fetch-Site': 'none',
            'Sec-Fetch-User': '?1',
            'Cache-Control': 'max-age=0',
        }
    
    def get_proxy(self) -> Optional[Dict[str, str]]:
        """Get a proxy from the pool."""
        if not self.config['proxy']['enabled']:
            return None
            
        # Verifica se é hora de rotacionar o proxy
        current_time = time.time()
        if (current_time - self.proxy_rotation_time) > self.config['proxy']['rotation_interval']:
            self._rotate_proxy()
            
        return self.current_proxy
    
    def _rotate_proxy(self):
        """Rotate to a new proxy."""
        for provider in self.config['proxy']['providers']:
            if not provider['enabled']:
                continue
                
            try:
                # Aqui você implementaria a lógica específica para cada provedor
                # Por exemplo, para Luminati:
                if provider['name'] == 'luminati':
                    proxy = self._get_luminati_proxy()
                elif provider['name'] == 'brightdata':
                    proxy = self._get_brightdata_proxy()
                    
                if self._test_proxy(proxy):
                    self.current_proxy = proxy
                    self.proxy_rotation_time = time.time()
                    logger.info(f"Rotated to new proxy from {provider['name']}")
                    return
                    
            except Exception as e:
                logger.error(f"Error rotating proxy for {provider['name']}: {e}")
                
        logger.warning("Failed to rotate proxy, keeping current one")
    
    def _test_proxy(self, proxy: Dict[str, str]) -> bool:
        """Test if a proxy is working."""
        try:
            response = requests.get(
                self.config['proxy']['test_url'],
                proxies=proxy,
                timeout=5
            )
            return response.status_code == 200
        except:
            return False
    
    def get_selenium_options(self) -> Options:
        """Get configured Selenium options."""
        options = Options()
        
        # Adiciona opções do config
        for option in self.config['selenium']['chrome_options']:
            options.add_argument(option)
            
        if self.config['selenium']['stealth_mode']:
            # Adiciona opções para modo stealth
            options.add_argument('--disable-blink-features=AutomationControlled')
            options.add_experimental_option("excludeSwitches", ["enable-automation"])
            options.add_experimental_option('useAutomationExtension', False)
            
        # Adiciona proxy se configurado
        proxy = self.get_proxy()
        if proxy:
            options.add_argument(f'--proxy-server={proxy["http"]}')
            
        return options
    
    def apply_delay(self):
        """Apply a random delay between requests."""
        if self.config['global']['random_delay']:
            time.sleep(self.get_random_delay())
    
    def handle_rate_limit(self, source: str):
        """Handle rate limiting for a specific source."""
        key = f"rate_limit:{source}"
        
        if not self.config['rate_limiting']['enabled']:
            return
            
        # Implementa rate limiting usando Redis
        current = self.redis_client.incr(key)
        
        if current == 1:
            # Define TTL para a primeira requisição
            self.redis_client.expire(key, 60)  # 60 segundos
            
        rate_limit = self.config[source]['rate_limit']
        
        if current > rate_limit:
            wait_time = self.redis_client.ttl(key)
            logger.warning(f"Rate limit reached for {source}, waiting {wait_time} seconds")
            time.sleep(wait_time)
    
    def is_blocked(self, response_text: str) -> bool:
        """Check if the response indicates we're blocked."""
        block_indicators = [
            'captcha',
            'blocked',
            'too many requests',
            'rate limited',
            'please wait',
            'automated access',
            'unusual traffic',
        ]
        
        response_lower = response_text.lower()
        return any(indicator in response_lower for indicator in block_indicators)
    
    def handle_blocking(self, source: str):
        """Handle when we detect we're being blocked."""
        logger.warning(f"Blocking detected for {source}")
        
        # Rotaciona proxy
        self._rotate_proxy()
        
        # Aumenta o delay
        time.sleep(self.get_random_delay() * 2)
        
        # Limpa cookies se necessário
        if self.config['browser']['cookies_enabled']:
            self._clear_cookies(source)
    
    def _clear_cookies(self, source: str):
        """Clear cookies for a specific source."""
        cookie_file = f"{self.config['browser']['cookies_path']}/{source}.cookies"
        try:
            if os.path.exists(cookie_file):
                os.remove(cookie_file)
                logger.info(f"Cleared cookies for {source}")
        except Exception as e:
            logger.error(f"Error clearing cookies for {source}: {e}")
            
    def get_session(self, source: str) -> requests.Session:
        """Get a configured requests session."""
        session = requests.Session()
        
        # Configura headers
        session.headers.update(self.get_headers())
        
        # Configura proxy
        proxy = self.get_proxy()
        if proxy:
            session.proxies.update(proxy)
        
        # Carrega cookies salvos
        if self.config['browser']['cookies_enabled']:
            self._load_cookies(session, source)
            
        return session
    
    def _load_cookies(self, session: requests.Session, source: str):
        """Load cookies for a session."""
        cookie_file = f"{self.config['browser']['cookies_path']}/{source}.cookies"
        try:
            if os.path.exists(cookie_file):
                with open(cookie_file, 'r') as f:
                    cookies = json.load(f)
                    session.cookies.update(cookies)
        except Exception as e:
            logger.error(f"Error loading cookies for {source}: {e}")
            
    def save_cookies(self, session: requests.Session, source: str):
        """Save cookies from a session."""
        if not self.config['browser']['cookies_enabled']:
            return
            
        cookie_file = f"{self.config['browser']['cookies_path']}/{source}.cookies"
        try:
            os.makedirs(os.path.dirname(cookie_file), exist_ok=True)
            with open(cookie_file, 'w') as f:
                json.dump(dict(session.cookies), f)
        except Exception as e:
            logger.error(f"Error saving cookies for {source}: {e}") 