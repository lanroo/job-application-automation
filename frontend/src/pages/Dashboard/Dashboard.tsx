import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Grid,
  Typography,
  List,
  ListItem,
  ListItemText,
  Button,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Stack,
  alpha,
  CircularProgress,
  TextField,
  Chip,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import type { Theme } from '@mui/material/styles';
import type { SxProps } from '@mui/system';
import WorkIcon from '@mui/icons-material/Work';
import EmailIcon from '@mui/icons-material/Email';
import BusinessIcon from '@mui/icons-material/Business';
import LocationOnIcon from '@mui/icons-material/LocationOn';
import SendIcon from '@mui/icons-material/Send';
import ScheduleIcon from '@mui/icons-material/Schedule';
import {
  TrendingUp as TrendingUpIcon,
  CheckCircle as CheckCircleIcon,
  Person as PersonIcon,
  Search as SearchIcon,
  AutoAwesome as AutoAwesomeIcon,
  Settings as SettingsIcon,
  Refresh as RefreshIcon,
} from '@mui/icons-material';
import { format, formatDistanceToNow } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { useJobStats, useRecentActivity, useScrapersStatus } from '../../hooks/useJobs';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip as ChartTooltip,
  Legend,
} from 'chart.js';
import { ResponsivePie } from '@nivo/pie';
import { ResponsiveLine } from '@nivo/line';
import { ResponsiveHeatMap } from '@nivo/heatmap';
import { PieChart } from '@mui/x-charts/PieChart';
import { LineChart } from '@mui/x-charts/LineChart';

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  ChartTooltip,
  Legend
);

const StatCard = ({ title, value, icon, color, trend }: { 
  title: string; 
  value: string | number; 
  icon: React.ReactNode; 
  color: string;
  trend?: { value: number; isPositive: boolean };
}) => {
  const theme = useTheme();
  
  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          right: 0,
          width: '40%',
          height: '100%',
          background: `linear-gradient(to right, ${alpha(color, 0)}, ${alpha(color, 0.12)})`,
          borderRadius: 'inherit',
        },
      }}
    >
      <CardContent sx={{ width: '100%', p: 3 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Box
            sx={{
              p: 1,
              borderRadius: 2,
              bgcolor: alpha(color, 0.12),
              color: color,
              mr: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            {icon}
          </Box>
          <Typography color="text.secondary" variant="body2" fontWeight={500}>
            {title}
          </Typography>
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Typography variant="h3" component="div">
            {value}
          </Typography>
          {trend && (
            <Typography
              variant="body2"
              sx={{
                color: trend.isPositive ? 'success.main' : 'error.main',
                display: 'flex',
                alignItems: 'center',
                gap: 0.5,
              }}
            >
              {trend.isPositive ? '+' : '-'}{trend.value}%
              <TrendingUpIcon
                sx={{
                  fontSize: 16,
                  transform: trend.isPositive ? 'none' : 'rotate(180deg)',
                }}
              />
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

interface GridItemProps {
  children: React.ReactNode;
  xs?: number;
  sm?: number;
  lg?: number;
  sx?: SxProps<Theme>;
}

const GridItem = ({ children, xs, sm, lg, sx }: GridItemProps) => (
  <Grid item xs={xs} sm={sm} lg={lg} sx={sx}>
    {children}
  </Grid>
);

const ScraperStatusCard = ({ title, count, status, lastRun }: { 
  title: string;
  count: number;
  status: 'running' | 'error' | 'stopped';
  lastRun: string;
}) => {
  const theme = useTheme();
  const colors = {
    running: theme.palette.info.main,
    error: theme.palette.error.main,
  };

  return (
    <Card sx={{ height: '100%' }}>
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">{title}</Typography>
          <Chip 
            label={status === 'running' ? 'Buscando...' : status === 'error' ? 'Erro' : 'Parado'}
            color={status === 'running' ? 'info' : status === 'error' ? 'error' : 'default'}
            size="small"
          />
        </Stack>
        <Typography variant="h3" sx={{ my: 2 }}>
          {count}
        </Typography>
        <Stack direction="row" justifyContent="space-between" alignItems="center">
          <Typography variant="body2" color="text.secondary">
            vagas encontradas
          </Typography>
          <Tooltip title={format(new Date(lastRun), "d 'de' MMMM 'às' HH:mm", { locale: ptBR })}>
            <Typography variant="caption" color="text.secondary">
              Última execução: {formatDistanceToNow(new Date(lastRun), { locale: ptBR, addSuffix: true })}
            </Typography>
          </Tooltip>
        </Stack>
      </CardContent>
    </Card>
  );
};

const MetricsCard = ({ title, value, trend, icon, color }: {
  title: string;
  value: string | number;
  trend?: { value: number; isPositive: boolean };
  icon: React.ReactNode;
  color: string;
}) => {
  const theme = useTheme();
  
  return (
    <Card>
      <CardContent>
        <Stack direction="row" spacing={2} alignItems="center">
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              bgcolor: alpha(color, 0.12),
              color: color,
              display: 'flex',
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
            <Stack direction="row" spacing={1} alignItems="baseline">
              <Typography variant="h4">
                {value}
              </Typography>
              {trend && (
                <Chip
                  size="small"
                  icon={<TrendingUpIcon sx={{ 
                    fontSize: '1rem !important',
                    transform: trend.isPositive ? 'none' : 'rotate(180deg)'
                  }} />}
                  label={`${trend.isPositive ? '+' : '-'}${trend.value}%`}
                  color={trend.isPositive ? 'success' : 'error'}
                  sx={{ height: 20 }}
                />
              )}
            </Stack>
          </Box>
        </Stack>
      </CardContent>
    </Card>
  );
};

const TopLocationsChart = () => {
  const theme = useTheme();
  const data = [
    { id: 'São Paulo', value: 45, label: 'São Paulo' },
    { id: 'Rio de Janeiro', value: 25, label: 'Rio de Janeiro' },
    { id: 'Curitiba', value: 15, label: 'Curitiba' },
    { id: 'Outros', value: 15, label: 'Outros' },
  ];

  return (
    <Box sx={{ height: 200 }}>
      <PieChart
        series={[{
          data,
          highlightScope: { fade: 'global', highlight: 'item' },
          innerRadius: 30,
        }]}
        slotProps={{
          legend: {
            direction: 'horizontal',
            position: { vertical: 'bottom', horizontal: 'center' },
          },
        }}
      />
    </Box>
  );
};

const ApplicationTrendsChart = () => {
  const theme = useTheme();
  const data = [
    { date: '2024-01', enviadas: 20, respostas: 8 },
    { date: '2024-02', enviadas: 25, respostas: 12 },
    { date: '2024-03', enviadas: 30, respostas: 15 },
    { date: '2024-04', enviadas: 35, respostas: 18 },
    { date: '2024-05', enviadas: 40, respostas: 22 },
    { date: '2024-06', enviadas: 45, respostas: 25 },
  ];

  return (
    <Box sx={{ height: 300, width: '100%' }}>
      <LineChart
        series={[
          {
            data: data.map(d => d.enviadas),
            label: 'Candidaturas Enviadas',
            color: theme.palette.primary.main,
          },
          {
            data: data.map(d => d.respostas),
            label: 'Respostas Recebidas',
            color: theme.palette.secondary.main,
          },
        ]}
        xAxis={[{
          data: data.map(d => d.date),
          scaleType: 'band',
        }]}
        sx={{
          '.MuiLineElement-root': {
            strokeWidth: 2,
          },
          '.MuiMarkElement-root': {
            stroke: 'none',
          },
        }}
      />
    </Box>
  );
};

const CompanyTypeDistribution = () => {
  const theme = useTheme();
  const data = [
    { id: 'Startups', value: 35, label: 'Startups' },
    { id: 'Grandes Empresas', value: 40, label: 'Grandes Empresas' },
    { id: 'Consultorias', value: 15, label: 'Consultorias' },
    { id: 'Outros', value: 10, label: 'Outros' },
  ];

  return (
    <Box sx={{ height: 200 }}>
      <PieChart
        series={[{
          data,
          highlightScope: { fade: 'global', highlight: 'item' },
          innerRadius: 60,
        }]}
        slotProps={{
          legend: {
            direction: 'horizontal',
            position: { vertical: 'bottom', horizontal: 'center' },
          },
        }}
      />
    </Box>
  );
};

export const Dashboard = () => {
  const theme = useTheme();
  const { data: stats, isLoading: isLoadingStats } = useJobStats();
  const { data: recentActivity, isLoading: isLoadingActivity } = useRecentActivity();
  const { data: scrapersStatus, isLoading: isLoadingScrapers } = useScrapersStatus();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState(0);

  if (isLoadingStats || isLoadingActivity || isLoadingScrapers) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 4 }}>
        <Typography variant="h4">
          Automação de Candidaturas
        </Typography>
        <Stack direction="row" spacing={2}>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => window.location.reload()}
          >
            Atualizar
          </Button>
          <Button
            variant="contained"
            startIcon={<SettingsIcon />}
          >
            Configurações
          </Button>
        </Stack>
      </Stack>

      {/* Barra de Busca e Ações */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <TextField
                fullWidth
                placeholder="Ex: Desenvolvedor Python, Frontend Engineer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
                }}
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <Stack direction="row" spacing={2} justifyContent={{ xs: 'flex-start', md: 'flex-end' }}>
                <Button
                  variant="contained"
                  startIcon={<AutoAwesomeIcon />}
                  onClick={() => console.log('Iniciar busca')}
                >
                  Iniciar Busca
                </Button>
                <Button
                  variant="outlined"
                  startIcon={<ScheduleIcon />}
                  onClick={() => console.log('Agendar')}
                >
                  Agendar
                </Button>
              </Stack>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Métricas Principais */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricsCard
            title="Total de Vagas"
            value={stats?.total || 0}
            icon={<WorkIcon />}
            color={theme.palette.primary.main}
            trend={{ value: 15, isPositive: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricsCard
            title="Taxa de Resposta"
            value={`${((stats?.applied || 0) / (stats?.total || 1) * 100).toFixed(1)}%`}
            icon={<EmailIcon />}
            color={theme.palette.secondary.main}
            trend={{ value: 8, isPositive: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricsCard
            title="Empresas Alcançadas"
            value={stats?.companies_reached || 0}
            icon={<BusinessIcon />}
            color={theme.palette.success.main}
            trend={{ value: 12, isPositive: true }}
          />
        </Grid>
        <Grid item xs={12} sm={6} lg={3}>
          <MetricsCard
            title="Localidades"
            value={stats?.locations || 0}
            icon={<LocationOnIcon />}
            color={theme.palette.warning.main}
            trend={{ value: 5, isPositive: true }}
          />
        </Grid>
      </Grid>

      {/* Status dos Scrapers */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <ScraperStatusCard
            title="LinkedIn"
            count={scrapersStatus?.linkedin.jobsFound || 0}
            status={scrapersStatus?.linkedin.status || 'stopped'}
            lastRun={scrapersStatus?.linkedin.lastRun || new Date().toISOString()}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <ScraperStatusCard
            title="Google Jobs"
            count={scrapersStatus?.google.jobsFound || 0}
            status={scrapersStatus?.google.status || 'stopped'}
            lastRun={scrapersStatus?.google.lastRun || new Date().toISOString()}
          />
        </Grid>
        <Grid item xs={12} md={4}>
          <ScraperStatusCard
            title="Email Discovery"
            count={scrapersStatus?.email_discovery.jobsFound || 0}
            status={scrapersStatus?.email_discovery.status || 'stopped'}
            lastRun={scrapersStatus?.email_discovery.lastRun || new Date().toISOString()}
          />
        </Grid>
      </Grid>

      {/* Tabs para Análises */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Tabs
            value={activeTab}
            onChange={(_, newValue) => setActiveTab(newValue)}
            sx={{ mb: 2 }}
          >
            <Tab label="Tendências" />
            <Tab label="Localidades" />
            <Tab label="Tipos de Empresa" />
          </Tabs>

          {activeTab === 0 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Tendência de Candidaturas
              </Typography>
              <ApplicationTrendsChart />
            </Box>
          )}

          {activeTab === 1 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Distribuição por Localidade
              </Typography>
              <TopLocationsChart />
            </Box>
          )}

          {activeTab === 2 && (
            <Box>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Tipos de Empresa
              </Typography>
              <CompanyTypeDistribution />
            </Box>
          )}
        </CardContent>
      </Card>

      {/* Atividades Recentes e Status */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <Card>
            <CardContent>
              <Typography variant="h6" sx={{ mb: 2 }}>
                Atividades Recentes
              </Typography>
              <List>
                {(recentActivity || []).map((activity) => (
                  <ListItem
                    key={activity.id}
                    sx={{
                      borderLeft: 3,
                      borderColor: theme.palette.info.main,
                      mb: 1,
                      bgcolor: alpha(theme.palette.info.main, 0.05),
                    }}
                  >
                    <ListItemText
                      primary={activity.message}
                      secondary={format(new Date(activity.timestamp), "d 'de' MMMM 'às' HH:mm", { locale: ptBR })}
                    />
                    {activity.status === 'new' && (
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<SendIcon />}
                        sx={{ ml: 2 }}
                        onClick={() => console.log('Enviar currículo')}
                      >
                        Enviar
                      </Button>
                    )}
                  </ListItem>
                ))}
              </List>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card>
            <CardContent>
              <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 2 }}>
                <Typography variant="h6">
                  Status da Automação
                </Typography>
                <Tooltip title="Próxima execução em 30 minutos">
                  <IconButton size="small">
                    <ScheduleIcon />
                  </IconButton>
                </Tooltip>
              </Stack>
              <List>
                <ListItem>
                  <ListItemText 
                    primary="Emails Descobertos" 
                    secondary={`${stats?.applied || 0} de ${stats?.total || 0} empresas`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Currículos Enviados" 
                    secondary={`${stats?.applied || 0} empresas`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Taxa de Entrega" 
                    secondary={`${(stats?.success_rate || 0).toFixed(1)}%`}
                  />
                </ListItem>
                <ListItem>
                  <ListItemText 
                    primary="Próxima Varredura" 
                    secondary="Em 30 minutos"
                  />
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}; 