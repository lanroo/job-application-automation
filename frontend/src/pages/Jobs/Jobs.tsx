import { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Stack,
  useTheme,
  alpha,
  IconButton,
  Tooltip,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import type { GridColDef } from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import FilterListIcon from '@mui/icons-material/FilterList';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import BookmarkIcon from '@mui/icons-material/Bookmark';
import BookmarkBorderIcon from '@mui/icons-material/BookmarkBorder';

// Sample data - replace with real data from your backend
const sampleJobs = [
  {
    id: 1,
    title: 'Senior Frontend Developer',
    company: 'Tech Corp',
    location: 'Remote',
    salary: '$120k - $150k',
    status: 'New',
    postedDate: '2024-03-15',
    technologies: ['React', 'TypeScript', 'Node.js'],
    saved: true,
  },
  {
    id: 2,
    title: 'Full Stack Engineer',
    company: 'Innovation Labs',
    location: 'Hybrid',
    salary: '$100k - $130k',
    status: 'Applied',
    postedDate: '2024-03-14',
    technologies: ['Python', 'Django', 'React'],
    saved: false,
  },
  {
    id: 3,
    title: 'Backend Developer',
    company: 'Future Tech',
    location: 'On-site',
    salary: '$110k - $140k',
    status: 'Interview',
    postedDate: '2024-03-13',
    technologies: ['Java', 'Spring Boot', 'PostgreSQL'],
    saved: true,
  },
];

export const Jobs = () => {
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [locationFilter, setLocationFilter] = useState('');
  const [experienceFilter, setExperienceFilter] = useState('');
  const [savedJobs, setSavedJobs] = useState<number[]>(
    sampleJobs.filter(job => job.saved).map(job => job.id)
  );

  const handleToggleSave = (jobId: number) => {
    setSavedJobs(prev =>
      prev.includes(jobId)
        ? prev.filter(id => id !== jobId)
        : [...prev, jobId]
    );
  };

  const columns: GridColDef[] = [
    {
      field: 'saved',
      headerName: '',
      width: 50,
      renderCell: (params) => (
        <IconButton
          onClick={() => handleToggleSave(params.row.id)}
          sx={{ color: savedJobs.includes(params.row.id) ? 'warning.main' : 'text.secondary' }}
        >
          {savedJobs.includes(params.row.id) ? <BookmarkIcon /> : <BookmarkBorderIcon />}
        </IconButton>
      ),
    },
    {
      field: 'title',
      headerName: 'Job Title',
      width: 300,
      renderCell: (params) => (
        <Box>
          <Typography variant="body1" fontWeight={500}>
            {params.value}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {params.row.company}
          </Typography>
        </Box>
      ),
    },
    {
      field: 'location',
      headerName: 'Location',
      width: 150,
      renderCell: (params) => (
        <Chip
          label={params.value}
          size="small"
          sx={{
            bgcolor: alpha(theme.palette.primary.main, 0.1),
            color: 'primary.main',
          }}
        />
      ),
    },
    {
      field: 'salary',
      headerName: 'Salary',
      width: 150,
    },
    {
      field: 'technologies',
      headerName: 'Technologies',
      width: 300,
      renderCell: (params) => (
        <Stack direction="row" spacing={1}>
          {params.value.map((tech: string) => (
            <Chip
              key={tech}
              label={tech}
              size="small"
              sx={{
                bgcolor: alpha(theme.palette.secondary.main, 0.1),
                color: 'secondary.main',
              }}
            />
          ))}
        </Stack>
      ),
    },
    {
      field: 'status',
      headerName: 'Status',
      width: 120,
      renderCell: (params) => {
        const statusColors = {
          New: theme.palette.info.main,
          Applied: theme.palette.warning.main,
          Interview: theme.palette.success.main,
          Rejected: theme.palette.error.main,
        };
        const status = params.value as keyof typeof statusColors;
        return (
          <Chip
            label={status}
            size="small"
            sx={{
              bgcolor: alpha(statusColors[status], 0.1),
              color: statusColors[status],
            }}
          />
        );
      },
    },
    {
      field: 'postedDate',
      headerName: 'Posted Date',
      width: 150,
    },
    {
      field: 'actions',
      headerName: '',
      width: 50,
      renderCell: () => (
        <Tooltip title="More options">
          <IconButton size="small">
            <MoreVertIcon />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  return (
    <Box>
      <Typography variant="h4" gutterBottom fontWeight="600" sx={{ mb: 4 }}>
        Job Search
      </Typography>

      {/* Search and Filters */}
      <Card sx={{ mb: 3 }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
            <TextField
              fullWidth
              label="Search Jobs"
              variant="outlined"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon color="action" sx={{ mr: 1 }} />,
              }}
              sx={{ flex: { xs: '1 1 100%', sm: '1 1 auto' } }}
            />
            <FormControl sx={{ minWidth: { xs: '100%', sm: 200 } }}>
              <InputLabel>Location</InputLabel>
              <Select
                value={locationFilter}
                label="Location"
                onChange={(e) => setLocationFilter(e.target.value)}
              >
                <MenuItem value="">All Locations</MenuItem>
                <MenuItem value="remote">Remote</MenuItem>
                <MenuItem value="onsite">On-site</MenuItem>
                <MenuItem value="hybrid">Hybrid</MenuItem>
              </Select>
            </FormControl>
            <FormControl sx={{ minWidth: { xs: '100%', sm: 200 } }}>
              <InputLabel>Experience</InputLabel>
              <Select
                value={experienceFilter}
                label="Experience"
                onChange={(e) => setExperienceFilter(e.target.value)}
              >
                <MenuItem value="">All Levels</MenuItem>
                <MenuItem value="junior">Junior</MenuItem>
                <MenuItem value="mid">Mid-Level</MenuItem>
                <MenuItem value="senior">Senior</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="contained"
              startIcon={<FilterListIcon />}
              sx={{
                minWidth: { xs: '100%', sm: 120 },
                height: 56,
              }}
            >
              Filter
            </Button>
          </Box>

          {/* Active Filters */}
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {locationFilter && (
              <Chip
                label={`Location: ${locationFilter}`}
                onDelete={() => setLocationFilter('')}
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: 'primary.main',
                }}
              />
            )}
            {experienceFilter && (
              <Chip
                label={`Experience: ${experienceFilter}`}
                onDelete={() => setExperienceFilter('')}
                sx={{
                  bgcolor: alpha(theme.palette.primary.main, 0.1),
                  color: 'primary.main',
                }}
              />
            )}
          </Stack>
        </CardContent>
      </Card>

      {/* Jobs Grid */}
      <Card>
        <CardContent sx={{ p: 0 }}>
          <DataGrid
            rows={sampleJobs}
            columns={columns}
            autoHeight
            pageSizeOptions={[10, 25, 50]}
            initialState={{
              pagination: {
                paginationModel: { pageSize: 10 },
              },
            }}
            disableRowSelectionOnClick
            sx={{
              border: 'none',
              '& .MuiDataGrid-cell': {
                borderBottom: `1px solid ${theme.palette.divider}`,
              },
              '& .MuiDataGrid-columnHeaders': {
                bgcolor: alpha(theme.palette.primary.main, 0.02),
                borderBottom: `1px solid ${theme.palette.divider}`,
              },
              '& .MuiDataGrid-row:hover': {
                bgcolor: alpha(theme.palette.primary.main, 0.02),
              },
            }}
          />
        </CardContent>
      </Card>
    </Box>
  );
}; 