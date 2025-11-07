import GithubCommitsWidget from './GithubCommitsWidget';
import GithubNotificationsWidget from './GithubNotificationsWidget';
import GithubPRsWidget from './GithubPRsWidget';
import GithubReposWidget from './GithubReposWidget';
import GoogleSearchWidget from './GoogleSearchWidget';
import WidgetCard from './WidgetCard';
import ZenQuotesWidget from './ZenQuotesWidget';

// Registry mapping widget template `name` to widget component
const registry = {
	web_search: GoogleSearchWidget,
	random_quote: ZenQuotesWidget,
	last_repositories: GithubReposWidget,
	last_commits: GithubCommitsWidget,
	notifications: GithubNotificationsWidget,
	pull_requests: GithubPRsWidget
};

export function getWidgetComponentByName(name) {
	return registry[name] || WidgetCard;
}

export default registry;
