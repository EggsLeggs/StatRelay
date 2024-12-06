# DiscordBotStats

# Make sure perms for config is correct

docker compose exec -it --user root directus chown -R node:node /directus/schema-sync
docker compose exec -it --user root directus chown -R node:node /directus/uploads

# Due to windows, volumes for database and directus images are mounted to named volumes

Directus SSO
very brief guide https://www.restack.io/docs/directus-knowledge-directus-login-guide#clpjnjftn0589x40vxmdwnf7b
example implementation: https://github.com/joselcvarela/directus-examples/tree/main/sso-integration
might be useful but haven't checked: https://medium.com/@davidadeboye/custom-authentication-in-directus-4c7fb3afd0e2

Instead of the Deno API, maybe just have a directus extension
https://docs.directus.io/guides/extensions/endpoints-api-proxy-twilio.html

    // Example bot object:
    // {
    //   "bot_id": "818808873166176266",
    //   "connections": [
    //     {
    //       "api_token": "",
    //       "type": {
    //         "id": 1,
    //         "display_name": "top.gg",
    //         "base_url": "https://top.gg/api",
    //         "stat_post_path": "/bots/:bot_id/stats",
    //         "authentication_header_key": "Authorization",
    //         "authentication_header_value": ":token",
    //         "stat_post_body_server_count_key": "server_count",
    //				 "stat_post_body_options": [
    //					 {
    //                         body_key: string;
    //                         body_type: string;
    //                         data_type: string;
    //                         id: number;
    //                         is_required: boolean;
    //					 }
    //					]
    //				 "stat_post_headers": [
    //					 {
    //							"supported_connections_headers_id": {
    //						 		"key": "Content-Type",
    //						 		"value": "application/json"
    //							}
    //					 }
    //					]
    //       }
    //     }
    //   ]
    // }
