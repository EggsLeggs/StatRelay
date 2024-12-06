import { Request, Response, NextFunction } from "express";
import type { Logs } from "../types/generated-directus";

export const logResponses = (
  req: Request,
  res: Response,
  next: NextFunction,
  itemServices: any
) => {
  try {
    interface LogService {
      createOne: (log: Omit<Logs, "id">) => Promise<Logs>;
    }

    const logService: LogService = new itemServices("logs", {
      schema: req.schema,
      accountability: req.accountability,
    });

    const { bot_id } = req.params as { bot_id: string };

    let send = res.send;
    res.send = (c) => {
      const responses = Object.keys(c.responses).map((key) => {
        return {
          duration: c.responses[key].duration,
          time_finished: new Date(c.responses[key].timestamp).toISOString(),
          http_status_code: c.responses[key].status,
          http_body: c.responses[key].body,
          connection_id: parseInt(key),
        };
      });

      // TODO: add stats to logs

      logService.createOne({
        http_method: req.method,
        pathname: req.path,
        http_status_code: res.statusCode,
        // TODO: add duration of request
        // duration: rt,
        bot_id: bot_id,
        child_logs: responses,
      });

      res.send = send;
      return res.send(c);
    };
    next();
  } catch (error) {
    console.error(error);
    next();
  }
};
