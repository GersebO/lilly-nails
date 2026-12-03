import type { NextFunction, Request, Response } from "express";
import * as BookingRequestService from "../services/bookingRequest";
import { sendResponse } from "../utils/sendResponse";

export async function createPublic(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await BookingRequestService.createPublic(req.body), 201);
  } catch (err) {
    next(err);
  }
}
