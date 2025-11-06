import { 
  FiGithub, 
  FiTrello, 
  FiSearch, 
  FiCloud,
  FiSlack,
  FiBox
} from 'react-icons/fi';

const serviceIcons = {
  'github': FiGithub,
  'trello': FiTrello,
  'google-search': FiSearch,
  'weather': FiCloud,
  'slack': FiSlack,
  'default': FiBox
};

export function getServiceIcon(serviceName) {
  return serviceIcons[serviceName.toLowerCase()] || serviceIcons.default;
}