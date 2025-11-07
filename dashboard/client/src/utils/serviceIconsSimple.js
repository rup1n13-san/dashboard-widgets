import { FiGithub, FiTrello, FiSearch, FiBook, FiBox, FiYoutube } from 'react-icons/fi';

// Mapping based exactly on server seed service 'name' values
const serviceIcons = {
  trello: FiTrello,
  google: FiSearch,
  github: FiGithub,
  zenquotes: FiBook,
  youtube: FiYoutube,
  default: FiBox,
};

export function getServiceIcon(serviceName) {
  if (!serviceName || typeof serviceName !== 'string') return serviceIcons.default;
  const key = serviceName.toLowerCase();
  return serviceIcons[key] || serviceIcons.default;
}
