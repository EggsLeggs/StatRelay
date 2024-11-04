import { Request, Response } from "express";

export const getHelloWorld = (_req: Request, res: Response) => {
  res.send("Hello, World!");
};
