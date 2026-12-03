import type { NextFunction, Request, Response } from "express";
import type { BookingFilterInput } from "../schemas/bookingRequest";
import * as BookingRequestService from "../services/bookingRequest";
import { sendResponse } from "../utils/sendResponse";

export async function createPublic(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await BookingRequestService.createPublic(req.body), 201);
  } catch (err) {
    next(err);
  }
}

export async function getAll(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await BookingRequestService.getAll());
  } catch (err) {
    next(err);
  }
}

export async function getByFields(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await BookingRequestService.getByFields(req.query as unknown as BookingFilterInput));
  } catch (err) {
    next(err);
  }
}

export async function upsert(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await BookingRequestService.upsert(req.body));
  } catch (err) {
    next(err);
  }
}

export async function remove(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    sendResponse(req, res, await BookingRequestService.remove(req.params.id as string));
  } catch (err) {
    next(err);
  }
}
