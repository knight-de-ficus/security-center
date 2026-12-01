import {
  metricAppearances,
  serverMetricAppearance,
} from "../src/utils/metric-appearance.ts";
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  tablePage,
  positiveInteger,
  togglePageSelection,
} from "../src/components/common/data-table/model.ts";
import { navigationUrl } from "../src/utils/navigation-url.ts";
import { requestJson, HttpError } from "../src/utils/http.ts";
const data = [
  { id: "a", name: "Alpha", n: 10 },
  { id: "b", name: "Beta", n: 2 },
  { id: "c", name: "Gamma", n: null },
];
const columns = [
  { id: "name", value: (r) => r.name, sortable: true },
  { id: "n", value: (r) => r.n, sortable: true },
];
const query = { search: "", sort: null, pageIndex: 0, pageSize: 2 };
test("numeric sorting, missing values last, input remains untouched", () => {
  assert.deepEqual(
    tablePage(
      data,
      columns,
      { ...query, sort: { id: "n", descending: false } },
      "en",
    ).rows.map((r) => r.id),
    ["b", "a"],
  );
  assert.deepEqual(
    tablePage(
      data,
      columns,
      { ...query, pageSize: 10, sort: { id: "n", descending: true } },
      "en",
    ).rows.map((r) => r.id),
    ["a", "b", "c"],
  );
  assert.deepEqual(
    data.map((r) => r.id),
    ["a", "b", "c"],
  );
});
test("filter shrinks out-of-range pages and empty data has a valid page", () => {
  const result = tablePage(
    data,
    columns,
    { ...query, pageIndex: 20, search: " beta " },
    "en",
  );
  assert.equal(result.pageIndex, 0);
  assert.equal(result.total, 1);
  assert.equal(result.rows[0].id, "b");
  assert.equal(tablePage([], columns, query, "en").pages, 1);
  assert.equal(positiveInteger(0), 10);
  assert.equal(positiveInteger(Infinity), 10);
});
test("page selection preserves selections on other pages", () => {
  assert.deepEqual(togglePageSelection(["other"], ["a", "b"]), [
    "other",
    "a",
    "b",
  ]);
  assert.deepEqual(togglePageSelection(["other", "a", "b"], ["a", "b"]), [
    "other",
  ]);
});
test("URL object navigation keeps query arrays, hashes and current pathname", () => {
  assert.equal(
    navigationUrl(
      {
        pathname: "/records",
        query: { q: "a b", tag: ["a", "b"] },
        hash: "details",
      },
      "/",
    ),
    "/records?q=a+b&tag=a&tag=b#details",
  );
  assert.equal(
    navigationUrl({ query: { page: 2 } }, "/records"),
    "/records?page=2",
  );
});
test("JSON request handles empty success, HTTP failure and malformed payload", async () => {
  const original = globalThis.fetch;
  try {
    globalThis.fetch = async () => new Response(null, { status: 204 });
    assert.equal(await requestJson("/test"), null);
    globalThis.fetch = async () =>
      new Response('{"message":"denied"}', { status: 403 });
    await assert.rejects(
      requestJson("/test"),
      (e) =>
        e instanceof HttpError &&
        e.status === 403 &&
        e.body.message === "denied",
    );
    globalThis.fetch = async () =>
      new Response("broken", {
        headers: { "content-type": "application/json" },
      });
    await assert.rejects(requestJson("/test"), SyntaxError);
    const abort = new AbortController();
    abort.abort();
    globalThis.fetch = async (_url, options) => {
      assert.equal(options.signal, abort.signal);
      throw new DOMException("Aborted", "AbortError");
    };
    await assert.rejects(requestJson("/test", { signal: abort.signal }), {
      name: "AbortError",
    });
  } finally {
    globalThis.fetch = original;
  }
});

test("default metric appearance stays compatible and is listed first", () => {
  assert.equal(metricAppearances[0], "plain");
  assert.equal(serverMetricAppearance(), "plain");
});
