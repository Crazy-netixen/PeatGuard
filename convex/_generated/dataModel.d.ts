/* eslint-disable */
/**
 * Bootstrap Convex data model.
 *
 * Running `npx convex dev` or `npx convex codegen` will replace this file with
 * schema-derived table and document types.
 */
import type { GenericId } from "convex/server";

export type DataModel = any;
export type Id<TableName extends string> = GenericId<TableName>;
export type Doc<TableName extends string> = Record<string, unknown> & {
  _id: Id<TableName>;
  _creationTime: number;
};
