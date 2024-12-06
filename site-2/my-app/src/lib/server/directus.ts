import { createDirectus, rest } from '@directus/sdk';
import type { CustomDirectusTypes } from '../types/directus';

const apiUrl = Bun.env['API_URL'] as string;

type Fetch = typeof fetch;

// ! FIXME: Currently all collections are public but on auth addition it should be scoped to what the user has created

function getDirectusInstance(fetch: Fetch) {
	// const options = fetch ? { globals: { fetch } } : {};
	const options = { globals: { fetch } };
	const directus = createDirectus<CustomDirectusTypes>(apiUrl, options).with(rest());
	return directus;
}

export default getDirectusInstance;
