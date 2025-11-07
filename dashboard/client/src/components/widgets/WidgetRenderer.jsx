import { getWidgetComponentByName } from './widgetRegistry';

export default function WidgetRenderer({ widget, instance, ...rest }) {
	const name = widget?.name;
	const Component = getWidgetComponentByName(name);

	return <Component widget={widget} instance={instance} {...rest} />;
}
