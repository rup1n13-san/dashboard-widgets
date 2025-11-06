import GoogleSearchWidget from './GoogleSearchWidget';
import WidgetCard from './WidgetCard';

// Registry mapping widget template `name` to widget component
const registry = {
  'web_search': GoogleSearchWidget
};

export function getWidgetComponentByName(name) {
  return registry[name] || WidgetCard;
}

export default registry;
