import GithubNotificationsWidget from './GithubNotificationsWidget';
import GithubUserReposWidget from './GithubUserReposWidget';
import GoogleSearchWidget from './GoogleSearchWidget';
import WidgetCard from './WidgetCard';
import ZenQuotesWidget from './ZenQuotesWidget';
import WeatherWidget from './WeatherCurrentWidget';
import WeatherForecastWidget from './WeatherForecast';
// Registry mapping widget template `name` to widget component
const registry = {
	web_search: GoogleSearchWidget,
	random_quote: ZenQuotesWidget,
	last_repositories: GithubUserReposWidget,
	notifications: GithubNotificationsWidget,
	weather_today: WeatherWidget,
	weather_forecast: WeatherForecastWidget,
};

export function getWidgetComponentByName(name) {
	return registry[name] || WidgetCard;
}

export default registry;
