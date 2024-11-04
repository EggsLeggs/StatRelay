import { Request, Response, NextFunction } from "express";

export const logResponses = (
  req: Request,
  res: Response,
  next: NextFunction,
  itemServices: any
) => {
  console.log("testing response, response code is ", res.statusCode);
  // TODO add logger here
  // Response body for post is just:
  //   botId,
  //   duration,
  //   timestamp,
  //   responses: {
  //     duration: number;
  //     timestamp: number;
  //     status: number;
  //     body: any;
  //     connectionId: number;
  // }[]
  // Reponse body for get test is just:
  // the body saying : "Hello World"

  // make this universal for all responses
  // worth considering how to handle different data from different
  // inputs as itll have to be handled differently
  next();
};
