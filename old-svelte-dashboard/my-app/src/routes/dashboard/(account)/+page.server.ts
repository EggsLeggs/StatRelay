/** @type {import('./$types').PageLoad} */
import getDirectusInstance from '$lib/server/directus';
import { aggregate, readItems } from '@directus/sdk';

type Fetch = typeof fetch;

export async function load({ fetch }: { fetch: Fetch }) {
	const directus = getDirectusInstance(fetch);
	return {
		bots: await directus.request(
			readItems('bots', {
				// TODO add bot name
				fields: ['bot_id']
			})
		),
		// TODO limit to most recent with wanted data per bot
		stats: await directus.request(
			aggregate('logs', {
				groupBy: ['bot_id'],
				aggregate: {
					sum: 'http_status_code'
				}
			})
		)
	};
}

// TODO aggregate stats
