import GoogleSearchWidget from './GoogleSearchWidget';
import WidgetCard from './WidgetCard';
import ZenQuotesWidget from './ZenQuotesWidget';

// Registry mapping widget template `name` to widget component
const registry = {
	web_search: GoogleSearchWidget,
	random_quote: ZenQuotesWidget
};

export function getWidgetComponentByName(name) {
	return registry[name] || WidgetCard;
}

export default registry;
