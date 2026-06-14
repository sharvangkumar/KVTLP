import {
  VideoCall as VideoIcon, Videocam as ZoomIcon, Groups as TeamsIcon, InsertLink as OtherIcon,
} from '@mui/icons-material';
import { MeetingProvider } from '@types/index';

export const providerLabels: Record<MeetingProvider, string> = {
  [MeetingProvider.GOOGLE_MEET]: 'Google Meet',
  [MeetingProvider.ZOOM]: 'Zoom',
  [MeetingProvider.MICROSOFT_TEAMS]: 'Microsoft Teams',
  [MeetingProvider.OTHER]: 'Other',
};

export const providerIcon = (provider: MeetingProvider) => {
  switch (provider) {
    case MeetingProvider.GOOGLE_MEET: return <VideoIcon fontSize="small" />;
    case MeetingProvider.ZOOM: return <ZoomIcon fontSize="small" />;
    case MeetingProvider.MICROSOFT_TEAMS: return <TeamsIcon fontSize="small" />;
    default: return <OtherIcon fontSize="small" />;
  }
};
