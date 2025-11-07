import GithubCommitsWidget from './GithubCommitsWidget';
import GithubNotificationsWidget from './GithubNotificationsWidget';
import GithubPRsWidget from './GithubPRsWidget';
import GithubMyReposWidget from './GithubMyReposWidget';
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
	last_my_repositories: GithubMyReposWidget,
	last_commits: GithubCommitsWidget,
	notifications: GithubNotificationsWidget,
	pull_requests: GithubPRsWidget,
	weather_today: WeatherWidget,
	weather_forecast: WeatherForecastWidget,
};

export function getWidgetComponentByName(name) {
	return registry[name] || WidgetCard;
}

export default registry;
