import { Application } from "jsr:@oak/oak/application";
import { Router } from "jsr:@oak/oak/router";

const app = new Application();

// Logger
app.use(async (ctx, next) => {
  await next();
  const rt = ctx.response.headers.get("X-Response-Time");
  // Nicer logs for testing
  const colour = ctx.response.status >= 200 && ctx.response.status < 300 ? "green" : ctx.response.status >= 300 && ctx.response.status < 400 ? "yellow" : "red";
  console.log(`%c${ctx.response.status}%c ${ctx.request.method} ${ctx.request.url} - ${rt}`, `background-color: ${colour}`, "background-color: unset");
  
  // logs using CLF (Common Log Format)
  // Aim for something like this:
  // <remote_IP_address> - <client_user_name_if_available> [<timestamp>] "<request_method> <request_path> <request_protocol>" <origin_server_HTTP_status> <origin_server_content_size> "<request_referrer>" "<request_user_agent>" <number_of_requests_received_since_Traefik_started> "<Traefik_frontend_name>" "<Traefik_backend_URL>" <request_duration_in_ms>ms
  // ATM, we have:
  // <ip> - [<date>] "<method> <url> HTTP/1.1" <status> <response body> "<user-agent>" <response-time>
  // console.log(`${ctx.request.ip} - [${new Date().toUTCString()}] "${ctx.request.method} ${ctx.request.url} HTTP/1.1" ${ctx.response.status} ${String(ctx.response.body)} "${ctx.request.headers.get("user-agent")}" ${rt}`);
});

// Timing
app.use(async (ctx, next) => {
  const start = Date.now();
  await next();
  const ms = Date.now() - start;
  ctx.response.headers.set("X-Response-Time", `${ms}ms`);
});

const router = new Router();

router
  .get('/', (context) => {
    context.response.body = 'Hello world!';
  })
  .post("/stats/:bot_id", (ctx) => {
    // check if auth exists and if it's valid (for testing purposes, a bearer token "valid" is just "true")
    if (ctx.request.headers.get("Authorization") !== "Bearer valid") {
      ctx.response.status = 401;
      ctx.response.body = "Unauthorized";
      return;
    }
    if (ctx.params && ctx.params.bot_id) {
      const id = ctx.params.bot_id;
      ctx.response.body = `Bot ID: ${id}`;
      // TODO: if bot_id belongs to provided bearer token, then proceed
      // TODO: if bot_id does not belong to provided bearer token, then return 403
      // TODO: if bot_id does not exist, then return 404
    }
    // check if valid inputs using zod
  });

app.use(router.routes());
const port = 8080;
app.listen({ port: port });
console.log(`Server running on http://localhost:${port}`);

// stat types:
// server_count (required)
// shard_count (optional) -  number[]
// shard_id (optional - future) - future feature that will allow you to update a specific shard and we will calculate the total server count for you
// user_count (optional) - number (total users of all servers)