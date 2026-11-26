import { c as withLeadingSlash, j as joinRelativeURL, u as useRuntimeConfig, e as encodePath, d as defineRenderHandler, f as getQuery, h as createError, i as destr, k as getRouteRules, l as getResponseStatusText, m as getResponseStatus, b as useNitroApp } from '../_/nitro.mjs';
import { renderToString } from 'vue/server-renderer';
import { createHead as createHead$1, propsToString, renderSSRHead } from 'unhead/server';
import { stringify, uneval } from 'devalue';
import { walkResolver } from 'unhead/utils';
import { isRef, toValue, hasInjectionContext, inject, getCurrentScope, ref, watchEffect, getCurrentInstance, onBeforeUnmount, onDeactivated, onActivated } from 'vue';

// src/dependencies.ts
const EMPTY = [];
function collectComponent(manifest, root, component) {
	const deps = {
		scripts: {},
		styles: {},
		preload: {},
		prefetch: {}
	};
	const visited = /* @__PURE__ */ new Set();
	const walk = (moduleId) => {
		visited.add(moduleId);
		const partial = component.get(moduleId);
		if (moduleId === root) Object.assign(deps.scripts, partial.scripts);
		Object.assign(deps.styles, partial.styles);
		Object.assign(deps.preload, partial.preload);
		Object.assign(deps.prefetch, partial.prefetch);
		for (const depId of manifest[moduleId].imports || EMPTY) if (component.has(depId) && !visited.has(depId)) walk(depId);
	};
	walk(root);
	return deps;
}
/**
* Tarjan's strongly connected components algorithm. Returns the lowlink of
* `moduleId`, or `Infinity` once `moduleId` is resolved without ever joining
* the stack. A module only joins the stack when it has an unresolved import,
* so acyclic graphs never allocate Tarjan state.
*/
function visit(manifest, resolved, moduleId, tarjan) {
	const deps = {
		scripts: {},
		styles: {},
		preload: {},
		prefetch: {}
	};
	const meta = manifest[moduleId];
	if (!meta) {
		resolved[moduleId] = deps;
		return Infinity;
	}
	if (meta.file) {
		if (meta.preload) deps.preload[moduleId] = meta;
		if (meta.isEntry || meta.sideEffects) deps.scripts[moduleId] = meta;
	}
	for (const css of meta.css || EMPTY) {
		const cssResource = manifest[css];
		if (cssResource) {
			deps.styles[css] = deps.prefetch[css] = cssResource;
			if (cssResource.preload) deps.preload[css] = cssResource;
		}
	}
	for (const asset of meta.assets || EMPTY) {
		const assetResource = manifest[asset];
		if (assetResource) {
			deps.prefetch[asset] = assetResource;
			if (assetResource.preload) deps.preload[asset] = assetResource;
		}
	}
	let frame;
	let lowlink = Infinity;
	for (const depId of meta.imports || EMPTY) {
		let depDeps = resolved[depId];
		if (!depDeps) {
			if (!frame) {
				tarjan ||= {
					index: /* @__PURE__ */ new Map(),
					stack: [],
					count: 0
				};
				frame = {
					id: moduleId,
					order: tarjan.count++,
					deps
				};
				lowlink = frame.order;
				tarjan.index.set(moduleId, frame);
				tarjan.stack.push(frame);
			}
			const depFrame = tarjan.index.get(depId);
			const depLowlink = depFrame ? depFrame.order : visit(manifest, resolved, depId, tarjan);
			if (depLowlink < lowlink) lowlink = depLowlink;
			depDeps = resolved[depId];
			if (!depDeps) continue;
		}
		Object.assign(deps.styles, depDeps.styles);
		Object.assign(deps.preload, depDeps.preload);
		Object.assign(deps.prefetch, depDeps.prefetch);
	}
	if (!frame) {
		resolved[moduleId] = deps;
		return Infinity;
	}
	if (lowlink !== frame.order) return lowlink;
	const stack = tarjan.stack;
	if (stack[stack.length - 1] === frame) {
		stack.pop();
		resolved[moduleId] = deps;
		return lowlink;
	}
	const component = /* @__PURE__ */ new Map();
	let member;
	do {
		member = stack.pop();
		component.set(member.id, member.deps);
	} while (member !== frame);
	for (const root of component.keys()) resolved[root] = collectComponent(manifest, root, component);
	return lowlink;
}
/**
* Resolves `id` and every module it statically imports into `resolved`.
* Styles, preload and prefetch cover every reachable module, so modules in an
* import cycle all include the whole cycle.
*/
function resolveModuleDependencies(manifest, id, resolved) {
	if (!resolved[id]) visit(manifest, resolved, id, void 0);
	return resolved[id];
}

// src/runtime.ts
const MAX_INITIAL_SLOTS = 8192;
function createMergeSlots(capacity = 16) {
	return {
		slotOf: Object.create(null),
		count: 0,
		idOf: [],
		metaOf: [],
		scripts: new Uint8Array(capacity),
		styles: new Uint8Array(capacity),
		preload: new Uint8Array(capacity),
		prefetch: new Uint8Array(capacity),
		epoch: 0
	};
}
function slotFor(slots, id, meta) {
	let slot = slots.slotOf[id];
	if (slot === void 0) {
		slot = slots.count++;
		slots.slotOf[id] = slot;
		slots.idOf.push(id);
		slots.metaOf.push(meta);
		if (slot >= slots.scripts.length) {
			const capacity = slots.scripts.length * 2;
			for (const kind of [
				"scripts",
				"styles",
				"preload",
				"prefetch"
			]) {
				const grown = new Uint8Array(capacity);
				grown.set(slots[kind]);
				slots[kind] = grown;
			}
		}
	}
	return slot;
}
function createFragmentCaches() {
	return {
		style: [],
		script: [],
		preloadHint: [],
		prefetchHint: [],
		preloadHeader: [],
		prefetchHeader: [],
		href: []
	};
}
function createRendererContext({ manifest, precomputed, buildAssetsURL, dependencySetsCacheSize }) {
	if (!manifest && !precomputed) throw new Error("Either manifest or precomputed data must be provided");
	const cacheSize = typeof dependencySetsCacheSize === "number" && Number.isFinite(dependencySetsCacheSize) && dependencySetsCacheSize > 0 ? Math.floor(dependencySetsCacheSize) : dependencySetsCacheSize === void 0 ? 1e3 : 0;
	const entrypoints = [];
	let slotCapacity = 16;
	if (precomputed) slotCapacity = precomputed.resourceCount ?? 16;
	else if (manifest) for (const id in manifest) {
		slotCapacity++;
		if (manifest[id].isEntry) entrypoints.push(id);
	}
	const ctx = {
		buildAssetsURL: buildAssetsURL || withLeadingSlash,
		manifest,
		precomputed,
		updateManifest,
		_dependencies: {},
		_dependencySets: /* @__PURE__ */ new Map(),
		_dependencySetAliases: /* @__PURE__ */ new Map(),
		_aliasIdHashes: Object.create(null),
		_aliasIdHashCount: 0,
		_dependencySetsCacheSize: cacheSize,
		_entrypoints: [],
		_renderedCache: /* @__PURE__ */ new WeakMap(),
		_fragments: createFragmentCaches(),
		_flatDependencies: Object.create(null),
		_mergeSlots: createMergeSlots(Math.min(slotCapacity, MAX_INITIAL_SLOTS)),
		_idScratch: []
	};
	function updateManifest(manifest) {
		ctx.manifest = manifest;
		ctx._dependencies = {};
		ctx._dependencySets.clear();
		ctx._dependencySetAliases.clear();
		ctx._aliasIdHashes = Object.create(null);
		ctx._aliasIdHashCount = 0;
		ctx._renderedCache = /* @__PURE__ */ new WeakMap();
		ctx._fragments = createFragmentCaches();
		ctx._flatDependencies = Object.create(null);
		let capacity = 16;
		const entrypoints = [];
		for (const id in manifest) {
			capacity++;
			if (manifest[id].isEntry) entrypoints.push(id);
		}
		ctx._mergeSlots = createMergeSlots(Math.min(capacity, MAX_INITIAL_SLOTS));
		ctx._entrypoints = entrypoints;
	}
	if (precomputed) {
		ctx._dependencies = precomputed.dependencies;
		ctx._entrypoints = precomputed.entrypoints;
	} else if (manifest) ctx._entrypoints = entrypoints;
	return ctx;
}
function getModuleDependencies(id, rendererContext) {
	if (rendererContext._dependencies[id]) return rendererContext._dependencies[id];
	if (!rendererContext.manifest) return rendererContext._dependencies[id] = {
		scripts: {},
		styles: {},
		preload: {},
		prefetch: {}
	};
	return resolveModuleDependencies(rendererContext.manifest, id, rendererContext._dependencies);
}
/** Past this, the table is dropped wholesale; stale alias keys stop matching. */
const MAX_ALIAS_ID_HASHES = 65536;
function aliasHash(rendererContext, entrypoints, requestIds) {
	let hashes = rendererContext._aliasIdHashes;
	if (rendererContext._aliasIdHashCount > MAX_ALIAS_ID_HASHES) {
		hashes = rendererContext._aliasIdHashes = Object.create(null);
		rendererContext._aliasIdHashCount = 0;
		rendererContext._dependencySetAliases.clear();
	}
	let sum = 0;
	let mixed = 1;
	let count = 0;
	for (const id of entrypoints) {
		let hash = hashes[id];
		if (hash === void 0) {
			hash = rendererContext._aliasIdHashCount++ * 2654435761 | 0;
			hashes[id] = hash;
		}
		sum = sum + hash | 0;
		mixed = mixed ^ hash + count | 0;
		count++;
	}
	if (requestIds) for (const id of requestIds) {
		let hash = hashes[id];
		if (hash === void 0) {
			hash = rendererContext._aliasIdHashCount++ * 2654435761 | 0;
			hashes[id] = hash;
		}
		sum = sum + hash | 0;
		mixed = mixed ^ hash + count | 0;
		count++;
	}
	return Math.imul(sum, 2654435761) ^ Math.imul(mixed, 40503) ^ count | 0;
}
function readAlias(rendererContext, aliasKey, moduleIds, entrypoints, requestIds) {
	const entry = rendererContext._dependencySetAliases.get(aliasKey);
	if (entry === void 0) return;
	const { ids } = entry;
	let i = 0;
	for (const id of entrypoints) if (ids[i++] !== id) return;
	if (requestIds) {
		for (const id of requestIds) if (ids[i++] !== id) return;
	}
	return i === ids.length ? entry.deps : void 0;
}
function setAlias(rendererContext, aliasKey, ids, deps, cacheSize) {
	const aliases = rendererContext._dependencySetAliases;
	aliases.set(aliasKey, {
		ids: [...ids],
		deps
	});
	if (aliases.size > cacheSize) {
		const oldest = aliases.keys().next().value;
		if (oldest !== void 0) aliases.delete(oldest);
	}
}
function collectInto(source, slots, mergeSlots) {
	for (const id in source) slots.push(slotFor(mergeSlots, id, source[id]));
}
/** A module's own styles are never preloaded; cross-module overlap is filtered per request. */
function collectPreload(deps, slots, mergeSlots) {
	const { styles, preload } = deps;
	for (const id in preload) {
		if (id in styles) continue;
		slots.push(slotFor(mergeSlots, id, preload[id]));
	}
}
/** Opt-out and a module's own preload and styles are fixed; cross-module overlap is not. */
function collectPrefetch(deps, source, slots, seen, mergeSlots) {
	const { styles, preload } = deps;
	for (const id in source) {
		const meta = source[id];
		if (!meta.prefetch || id in preload || id in styles) continue;
		const slot = slotFor(mergeSlots, id, meta);
		if (seen.has(slot)) continue;
		seen.add(slot);
		slots.push(slot);
	}
}
function getFlatDependencies(id, rendererContext) {
	const cached = rendererContext._flatDependencies[id];
	if (cached !== void 0) return cached;
	const deps = getModuleDependencies(id, rendererContext);
	const mergeSlots = rendererContext._mergeSlots;
	const flat = {
		scriptSlots: [],
		styleSlots: [],
		preloadSlots: [],
		prefetchSlots: []
	};
	collectInto(deps.scripts, flat.scriptSlots, mergeSlots);
	collectInto(deps.styles, flat.styleSlots, mergeSlots);
	collectPreload(deps, flat.preloadSlots, mergeSlots);
	const prefetchSeen = /* @__PURE__ */ new Set();
	collectPrefetch(deps, deps.prefetch, flat.prefetchSlots, prefetchSeen, mergeSlots);
	const dynamicImports = rendererContext.manifest?.[id]?.dynamicImports || rendererContext.precomputed?.modules[id]?.dynamicImports;
	if (dynamicImports) for (const dynamicDepId of dynamicImports) {
		const dynamicDeps = getModuleDependencies(dynamicDepId, rendererContext);
		collectPrefetch(deps, dynamicDeps.scripts, flat.prefetchSlots, prefetchSeen, mergeSlots);
		collectPrefetch(deps, dynamicDeps.styles, flat.prefetchSlots, prefetchSeen, mergeSlots);
		collectPrefetch(deps, dynamicDeps.preload, flat.prefetchSlots, prefetchSeen, mergeSlots);
	}
	rendererContext._flatDependencies[id] = flat;
	return flat;
}
/** The id list may contain duplicates: merging deduplicates at resource level. */
function resolveDependencies(moduleIds, rendererContext, aliasKey, hasAlias) {
	const cacheSize = rendererContext._dependencySetsCacheSize;
	const useCache = cacheSize > 0;
	let cacheKey = "";
	if (useCache) {
		if (moduleIds.length <= 1) cacheKey = moduleIds[0] || "";
		else cacheKey = [...new Set(moduleIds)].sort().join(",");
		const cached = rendererContext._dependencySets.get(cacheKey);
		if (cached !== void 0) {
			if (rendererContext._dependencySets.size >= cacheSize) {
				rendererContext._dependencySets.delete(cacheKey);
				rendererContext._dependencySets.set(cacheKey, cached);
			}
			if (hasAlias) setAlias(rendererContext, aliasKey, moduleIds, cached, cacheSize);
			return cached;
		}
	}
	const styleSlots = [];
	const scriptSlots = [];
	const preloadSlots = [];
	const prefetchSlots = [];
	const mergeSlots = rendererContext._mergeSlots;
	let epoch = mergeSlots.epoch + 1;
	if (epoch > 255) {
		epoch = 1;
		mergeSlots.scripts.fill(0);
		mergeSlots.styles.fill(0);
		mergeSlots.preload.fill(0);
		mergeSlots.prefetch.fill(0);
	}
	mergeSlots.epoch = epoch;
	let scriptSeen = mergeSlots.scripts;
	let styleSeen = mergeSlots.styles;
	let preloadSeen = mergeSlots.preload;
	let prefetchSeen = mergeSlots.prefetch;
	for (let m = 0; m < moduleIds.length; m++) {
		const flat = getFlatDependencies(moduleIds[m], rendererContext);
		if (mergeSlots.scripts !== scriptSeen) {
			scriptSeen = mergeSlots.scripts;
			styleSeen = mergeSlots.styles;
			preloadSeen = mergeSlots.preload;
			prefetchSeen = mergeSlots.prefetch;
		}
		for (let i = 0; i < flat.scriptSlots.length; i++) {
			const slot = flat.scriptSlots[i];
			if (scriptSeen[slot] === epoch) continue;
			scriptSeen[slot] = epoch;
			scriptSlots.push(slot);
		}
		for (let i = 0; i < flat.styleSlots.length; i++) {
			const slot = flat.styleSlots[i];
			if (styleSeen[slot] === epoch) continue;
			styleSeen[slot] = epoch;
			styleSlots.push(slot);
		}
		for (let i = 0; i < flat.preloadSlots.length; i++) {
			const slot = flat.preloadSlots[i];
			if (preloadSeen[slot] === epoch) continue;
			preloadSeen[slot] = epoch;
			preloadSlots.push(slot);
		}
		for (let i = 0; i < flat.prefetchSlots.length; i++) {
			const slot = flat.prefetchSlots[i];
			if (prefetchSeen[slot] === epoch) continue;
			prefetchSeen[slot] = epoch;
			prefetchSlots.push(slot);
		}
	}
	let kept = 0;
	for (let i = 0; i < preloadSlots.length; i++) {
		const slot = preloadSlots[i];
		if (styleSeen[slot] !== epoch) {
			preloadSlots[kept] = slot;
			kept++;
		}
	}
	preloadSlots.length = kept;
	kept = 0;
	const metaOf = mergeSlots.metaOf;
	for (let i = 0; i < prefetchSlots.length; i++) {
		const slot = prefetchSlots[i];
		if (metaOf[slot].prefetch && preloadSeen[slot] !== epoch && styleSeen[slot] !== epoch) {
			prefetchSlots[kept] = slot;
			kept++;
		}
	}
	prefetchSlots.length = kept;
	const order = {
		styleSlots,
		scriptSlots,
		preloadSlots,
		prefetchSlots,
		mergeSlots
	};
	const allDeps = new Proxy({ [SLOT_SOURCE]: order }, LAZY_DEPENDENCIES);
	rendererContext._renderedCache.set(allDeps, { order });
	if (useCache) {
		rendererContext._dependencySets.set(cacheKey, allDeps);
		if (rendererContext._dependencySets.size > cacheSize) {
			const oldest = rendererContext._dependencySets.keys().next().value;
			if (oldest !== void 0) rendererContext._dependencySets.delete(oldest);
		}
		if (hasAlias) setAlias(rendererContext, aliasKey, moduleIds, allDeps, cacheSize);
	}
	return allDeps;
}
function getRequestDependencies(ssrContext, rendererContext, options) {
	const excluded = options?.exclude ? new Set(options.exclude) : void 0;
	const hasExcluded = excluded && excluded.size > 0;
	if (!hasExcluded && ssrContext._requestDependencies) return ssrContext._requestDependencies;
	const requestIds = ssrContext.modules || ssrContext._registeredComponents;
	let aliasKey = 0;
	let hasAlias = false;
	if (!hasExcluded && rendererContext._dependencySetsCacheSize > 0) {
		aliasKey = aliasHash(rendererContext, rendererContext._entrypoints, requestIds);
		hasAlias = true;
		const aliased = readAlias(rendererContext, aliasKey, void 0, rendererContext._entrypoints, requestIds);
		if (aliased !== void 0) {
			ssrContext._requestDependencies = aliased;
			return aliased;
		}
	}
	const moduleIds = rendererContext._idScratch;
	moduleIds.length = 0;
	if (hasExcluded) {
		for (const id of rendererContext._entrypoints) if (!excluded.has(id)) moduleIds.push(id);
		if (requestIds) {
			for (const id of requestIds) if (!excluded.has(id)) moduleIds.push(id);
		}
	} else {
		for (const id of rendererContext._entrypoints) moduleIds.push(id);
		if (requestIds) for (const id of requestIds) moduleIds.push(id);
	}
	const deps = resolveDependencies(moduleIds, rendererContext, aliasKey, hasAlias);
	if (!hasExcluded) ssrContext._requestDependencies = deps;
	return deps;
}
function getRenderedOutputs(rendererContext, deps) {
	let entry = rendererContext._renderedCache.get(deps);
	if (!entry) {
		entry = {};
		rendererContext._renderedCache.set(deps, entry);
	}
	return entry;
}
const SLOT_SOURCE = Symbol("slots");
const SLOTS_FOR = {
	scripts: "scriptSlots",
	styles: "styleSlots",
	preload: "preloadSlots",
	prefetch: "prefetchSlots"
};
/** Records are built on first access; rendering reads the slot arrays directly. */
const LAZY_DEPENDENCIES = {
	get(target, key) {
		const value = target[key];
		if (value !== void 0 || !isRecordKey(key)) return value;
		return materialiseRecord(target, key);
	},
	has(target, key) {
		return isRecordKey(key) || key in target;
	},
	ownKeys(target) {
		const extra = Reflect.ownKeys(target).filter((key) => key !== SLOT_SOURCE && !isRecordKey(key));
		return extra.length > 0 ? [...RECORD_KEYS, ...extra] : RECORD_KEYS.slice();
	},
	getOwnPropertyDescriptor(target, key) {
		if (!isRecordKey(key)) return key === SLOT_SOURCE ? void 0 : Reflect.getOwnPropertyDescriptor(target, key);
		return {
			value: target[key] ?? materialiseRecord(target, key),
			writable: true,
			enumerable: true,
			configurable: true
		};
	},
	set(target, key, value) {
		target[key] = value;
		return true;
	},
	deleteProperty(target, key) {
		return Reflect.deleteProperty(target, key);
	}
};
const RECORD_KEYS = [
	"scripts",
	"styles",
	"preload",
	"prefetch"
];
function isRecordKey(key) {
	return key === "scripts" || key === "styles" || key === "preload" || key === "prefetch";
}
function materialiseRecord(target, key) {
	const order = target[SLOT_SOURCE];
	const record = buildRecord(order.mergeSlots, order[SLOTS_FOR[key]]);
	target[key] = record;
	return record;
}
function buildRecord(mergeSlots, slots) {
	const { idOf, metaOf } = mergeSlots;
	const record = {};
	for (let i = 0; i < slots.length; i++) {
		const slot = slots[i];
		record[idOf[slot]] = metaOf[slot];
	}
	return record;
}
function collectOrder(source, slots, mergeSlots) {
	for (const id in source) slots.push(slotFor(mergeSlots, id, source[id]));
}
/** Records supplied by a caller carry no order, so derive and memoize one. */
function getOrder(rendererContext, deps, rendered) {
	if (rendered.order) return rendered.order;
	const mergeSlots = rendererContext._mergeSlots;
	const order = {
		styleSlots: [],
		scriptSlots: [],
		preloadSlots: [],
		prefetchSlots: [],
		mergeSlots
	};
	collectOrder(deps.styles, order.styleSlots, mergeSlots);
	collectOrder(deps.scripts, order.scriptSlots, mergeSlots);
	collectOrder(deps.preload, order.preloadSlots, mergeSlots);
	collectOrder(deps.prefetch, order.prefetchSlots, mergeSlots);
	rendered.order = order;
	return order;
}
function renderStyles(ssrContext, rendererContext) {
	const deps = getRequestDependencies(ssrContext, rendererContext);
	const rendered = getRenderedOutputs(rendererContext, deps);
	if (rendered.styles !== void 0) return rendered.styles;
	const order = getOrder(rendererContext, deps, rendered);
	const metaOf = rendererContext._mergeSlots.metaOf;
	let result = "";
	const cache = rendererContext._fragments.style;
	for (let i = 0; i < order.styleSlots.length; i++) {
		const slot = order.styleSlots[i];
		let fragment = cache[slot];
		if (fragment === void 0) fragment = cache[slot] = `<link rel="stylesheet" href="${rendererContext.buildAssetsURL(metaOf[slot].file)}" crossorigin>`;
		result += fragment;
	}
	rendered.styles = result;
	return result;
}
const NO_SLOTS = [];
function hintVariant(options) {
	return (options?.scripts === false ? 1 : 0) | (options?.prefetch === false ? 2 : 0);
}
function isScriptResource(resource) {
	return !!resource.module || resource.resourceType === "script";
}
function renderResourceHints(ssrContext, rendererContext, options) {
	const deps = getRequestDependencies(ssrContext, rendererContext, options);
	const rendered = getRenderedOutputs(rendererContext, deps);
	const withScripts = options?.scripts !== false;
	const variant = hintVariant(options);
	const variants = rendered.hints ||= [];
	const cached = variants[variant];
	if (cached !== void 0) return cached;
	const order = getOrder(rendererContext, deps, rendered);
	const metaOf = rendererContext._mergeSlots.metaOf;
	let result = "";
	const preloadCache = rendererContext._fragments.preloadHint;
	for (let i = 0; i < order.preloadSlots.length; i++) {
		const slot = order.preloadSlots[i];
		if (!withScripts && isScriptResource(metaOf[slot])) continue;
		let fragment = preloadCache[slot];
		if (fragment === void 0) {
			const resource = metaOf[slot];
			const href = rendererContext.buildAssetsURL(resource.file);
			const rel = resource.module ? "modulepreload" : "preload";
			const crossorigin = resource.resourceType === "style" || resource.resourceType === "font" || resource.resourceType === "script" || resource.module ? " crossorigin" : "";
			fragment = resource.resourceType && resource.mimeType ? `<link rel="${rel}" as="${resource.resourceType}" type="${resource.mimeType}"${crossorigin} href="${href}">` : resource.resourceType ? `<link rel="${rel}" as="${resource.resourceType}"${crossorigin} href="${href}">` : `<link rel="${rel}"${crossorigin} href="${href}">`;
			preloadCache[slot] = fragment;
		}
		result += fragment;
	}
	const prefetchCache = rendererContext._fragments.prefetchHint;
	const prefetchSlots = options?.prefetch === false ? NO_SLOTS : order.prefetchSlots;
	for (let i = 0; i < prefetchSlots.length; i++) {
		const slot = prefetchSlots[i];
		if (!withScripts && isScriptResource(metaOf[slot])) continue;
		let fragment = prefetchCache[slot];
		if (fragment === void 0) {
			const resource = metaOf[slot];
			const href = rendererContext.buildAssetsURL(resource.file);
			const crossorigin = resource.resourceType === "style" || resource.resourceType === "font" || resource.resourceType === "script" || resource.module ? " crossorigin" : "";
			fragment = resource.resourceType && resource.mimeType ? `<link rel="prefetch" as="${resource.resourceType}" type="${resource.mimeType}"${crossorigin} href="${href}">` : resource.resourceType ? `<link rel="prefetch" as="${resource.resourceType}"${crossorigin} href="${href}">` : `<link rel="prefetch"${crossorigin} href="${href}">`;
			prefetchCache[slot] = fragment;
		}
		result += fragment;
	}
	variants[variant] = result;
	return result;
}
const NON_ASCII_RE = /[^\0-\u007F]+/g;
function renderResourceHeaders(ssrContext, rendererContext, options) {
	const deps = getRequestDependencies(ssrContext, rendererContext, options);
	const rendered = getRenderedOutputs(rendererContext, deps);
	const withScripts = options?.scripts !== false;
	const variant = hintVariant(options);
	const variants = rendered.headerLink ||= [];
	const cached = variants[variant];
	if (cached !== void 0) return { link: cached };
	const order = getOrder(rendererContext, deps, rendered);
	const metaOf = rendererContext._mergeSlots.metaOf;
	let link = "";
	const preloadCache = rendererContext._fragments.preloadHeader;
	for (let i = 0; i < order.preloadSlots.length; i++) {
		const slot = order.preloadSlots[i];
		if (!withScripts && isScriptResource(metaOf[slot])) continue;
		let header = preloadCache[slot];
		if (header === void 0) {
			const resource = metaOf[slot];
			header = `<${rendererContext.buildAssetsURL(resource.file).replace(NON_ASCII_RE, encodeURIComponent)}>; rel="${resource.module ? "modulepreload" : "preload"}"`;
			if (resource.resourceType) header += `; as="${resource.resourceType}"`;
			if (resource.mimeType) header += `; type="${resource.mimeType}"`;
			if (resource.resourceType === "style" || resource.resourceType === "font" || resource.resourceType === "script" || resource.module) header += "; crossorigin";
			preloadCache[slot] = header;
		}
		link = link ? `${link}, ${header}` : header;
	}
	const prefetchCache = rendererContext._fragments.prefetchHeader;
	const prefetchSlots = options?.prefetch === false ? NO_SLOTS : order.prefetchSlots;
	for (let i = 0; i < prefetchSlots.length; i++) {
		const slot = prefetchSlots[i];
		if (!withScripts && isScriptResource(metaOf[slot])) continue;
		let header = prefetchCache[slot];
		if (header === void 0) {
			const resource = metaOf[slot];
			header = `<${rendererContext.buildAssetsURL(resource.file).replace(NON_ASCII_RE, encodeURIComponent)}>; rel="prefetch"`;
			if (resource.resourceType) header += `; as="${resource.resourceType}"`;
			if (resource.mimeType) header += `; type="${resource.mimeType}"`;
			if (resource.resourceType === "style" || resource.resourceType === "font" || resource.resourceType === "script" || resource.module) header += "; crossorigin";
			prefetchCache[slot] = header;
		}
		link = link ? `${link}, ${header}` : header;
	}
	variants[variant] = link;
	return { link };
}
/** `buildAssetsURL` is a pure function of the id, so each result is built once. */
function hrefFor(rendererContext, slot, resource) {
	const cache = rendererContext._fragments.href;
	let href = cache[slot];
	if (href === void 0) href = cache[slot] = rendererContext.buildAssetsURL(resource.file);
	return href;
}
function getPreloadLinks(ssrContext, rendererContext, options) {
	const deps = getRequestDependencies(ssrContext, rendererContext, options);
	const order = getOrder(rendererContext, deps, getRenderedOutputs(rendererContext, deps));
	const metaOf = rendererContext._mergeSlots.metaOf;
	const withScripts = options?.scripts !== false;
	const result = [];
	for (let i = 0; i < order.preloadSlots.length; i++) {
		const slot = order.preloadSlots[i];
		const resource = metaOf[slot];
		if (!withScripts && isScriptResource(resource)) continue;
		result.push({
			rel: resource.module ? "modulepreload" : "preload",
			as: resource.resourceType,
			type: resource.mimeType ?? null,
			crossorigin: resource.resourceType === "style" || resource.resourceType === "font" || resource.resourceType === "script" || resource.module ? "" : null,
			href: hrefFor(rendererContext, slot, resource)
		});
	}
	return result;
}
function getPrefetchLinks(ssrContext, rendererContext, options) {
	if (options?.prefetch === false) return [];
	const deps = getRequestDependencies(ssrContext, rendererContext, options);
	const order = getOrder(rendererContext, deps, getRenderedOutputs(rendererContext, deps));
	const metaOf = rendererContext._mergeSlots.metaOf;
	const withScripts = options?.scripts !== false;
	const result = [];
	for (let i = 0; i < order.prefetchSlots.length; i++) {
		const slot = order.prefetchSlots[i];
		const resource = metaOf[slot];
		if (!withScripts && isScriptResource(resource)) continue;
		result.push({
			rel: "prefetch",
			as: resource.resourceType,
			type: resource.mimeType ?? null,
			crossorigin: resource.resourceType === "style" || resource.resourceType === "font" || resource.resourceType === "script" || resource.module ? "" : null,
			href: hrefFor(rendererContext, slot, resource)
		});
	}
	return result;
}
function renderScripts(ssrContext, rendererContext) {
	const deps = getRequestDependencies(ssrContext, rendererContext);
	const rendered = getRenderedOutputs(rendererContext, deps);
	if (rendered.scripts !== void 0) return rendered.scripts;
	const order = getOrder(rendererContext, deps, rendered);
	const metaOf = rendererContext._mergeSlots.metaOf;
	let result = "";
	const cache = rendererContext._fragments.script;
	for (let i = 0; i < order.scriptSlots.length; i++) {
		const slot = order.scriptSlots[i];
		let fragment = cache[slot];
		if (fragment === void 0) {
			const resource = metaOf[order.scriptSlots[i]];
			fragment = cache[slot] = resource.module ? `<script type="module" src="${rendererContext.buildAssetsURL(resource.file)}" crossorigin><\/script>` : `<script src="${rendererContext.buildAssetsURL(resource.file)}" defer crossorigin><\/script>`;
		}
		result += fragment;
	}
	rendered.scripts = result;
	return result;
}
function createRenderer(createApp, renderOptions) {
	const rendererContext = createRendererContext(renderOptions);
	return {
		rendererContext,
		async renderToString(ssrContext) {
			ssrContext._registeredComponents = ssrContext._registeredComponents || /* @__PURE__ */ new Set();
			const app = await (await Promise.resolve(createApp).then((r) => "default" in r ? r.default : r))(ssrContext);
			const html = await renderOptions.renderToString(app, ssrContext);
			const wrap = (fn) => () => fn(ssrContext, rendererContext);
			return {
				html,
				renderResourceHeaders: wrap(renderResourceHeaders),
				renderResourceHints: wrap(renderResourceHints),
				renderStyles: wrap(renderStyles),
				renderScripts: wrap(renderScripts)
			};
		}
	};
}

const VueResolver = (_, value) => {
  return isRef(value) ? toValue(value) : value;
};

const headSymbol = "usehead";
// @__NO_SIDE_EFFECTS__
function vueInstall(head) {
  const plugin = {
    install(app) {
      app.config.globalProperties.$unhead = head;
      app.config.globalProperties.$head = head;
      app.provide(headSymbol, head);
    }
  };
  return plugin.install;
}

// @__NO_SIDE_EFFECTS__
function injectHead() {
  if (hasInjectionContext()) {
    const instance = inject(headSymbol);
    if (instance) {
      return instance;
    }
  }
  throw new Error("useHead() was called without provide context, ensure you call it through the setup() function.");
}
function useHead(input, options = {}) {
  const head = options.head || /* @__PURE__ */ injectHead();
  return head.ssr ? head.push(input || {}, options) : clientUseHead(head, input, options);
}
function clientUseHead(head, input, options = {}) {
  const scope = getCurrentScope();
  if (scope && !scope.active)
    return { patch() {
    }, dispose() {
    }, _poll() {
    } };
  const deactivated = ref(false);
  let entry;
  watchEffect(() => {
    const i = deactivated.value ? {} : walkResolver(input, VueResolver);
    if (entry) {
      entry.patch(i);
    } else {
      entry = head.push(i, options);
    }
  });
  const vm = getCurrentInstance();
  if (vm) {
    onBeforeUnmount(() => {
      entry.dispose();
    });
    onDeactivated(() => {
      deactivated.value = true;
    });
    onActivated(() => {
      deactivated.value = false;
    });
  }
  return entry;
}

// @__NO_SIDE_EFFECTS__
function createHead(options = {}) {
  const head = createHead$1({
    ...options,
    propResolvers: [VueResolver]
  });
  head.install = vueInstall(head);
  return head;
}

const NUXT_RUNTIME_PAYLOAD_EXTRACTION = false;

const appHead = {"meta":[{"charset":"utf-8"},{"name":"viewport","content":"width=device-width, initial-scale=1"},{"name":"description","content":"Deliciosas tortas, cupcakes, galletas y postres artesanales en Cocholatte Repostero. Haz tu pedido directo por WhatsApp."},{"name":"theme-color","content":"#F274AB"},{"property":"og:site_name","content":"Cocholatte Repostero"},{"property":"og:type","content":"website"},{"property":"og:title","content":"Cocholatte Repostero — Repostería Artesanal"},{"property":"og:description","content":"Catálogo de repostería artesanal con amor. Tortas, brownies, cupcakes y más."},{"property":"og:locale","content":"es_CL"}],"link":[{"rel":"icon","type":"image/svg+xml","href":"/favicon.svg"},{"rel":"preconnect","href":"https://fonts.googleapis.com"},{"rel":"preconnect","href":"https://fonts.gstatic.com","crossorigin":""},{"rel":"stylesheet","href":"https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400..700;1,400..700&family=Poppins:wght@300;400;500;600;700&display=swap"}],"style":[],"script":[],"noscript":[],"htmlAttrs":{"lang":"es-CL"},"title":"Cocholatte Repostero — Repostería Artesanal con Amor"};

const appRootTag = "div";

const appRootAttrs = {"id":"__nuxt"};

const appTeleportTag = "div";

const appTeleportAttrs = {"id":"teleports"};

const appSpaLoaderTag = "div";

const appSpaLoaderAttrs = {"id":"__nuxt-loader"};

const appId = "nuxt-app";

function baseURL() {
	
	return useRuntimeConfig().app.baseURL;
}
function buildAssetsDir() {
	
	return useRuntimeConfig().app.buildAssetsDir;
}
function buildAssetsURL(...path) {
	return joinRelativeURL(publicAssetsURL(), buildAssetsDir(), ...path);
}
function publicAssetsURL(...path) {
	
	const app = useRuntimeConfig().app;
	const publicBase = app.cdnURL || app.baseURL;
	return path.length ? joinRelativeURL(publicBase, ...path) : publicBase;
}

// @ts-expect-error private property consumed by vite-generated url helpers
globalThis.__buildAssetsURL = buildAssetsURL;
// @ts-expect-error private property consumed by vite-generated url helpers
globalThis.__publicAssetsURL = publicAssetsURL;
const APP_ROOT_OPEN_TAG = `<${appRootTag}${propsToString(appRootAttrs)}>`;
const APP_ROOT_CLOSE_TAG = `</${appRootTag}>`;
// @ts-expect-error file will be produced after app build
const getServerEntry = () => import('../build/server.mjs').then((r) => r.default || r);
// @ts-expect-error file will be produced after app build
const getPrecomputedDependencies = () => import('../build/client.precomputed.mjs').then((r) => r.default || r).then((r) => typeof r === "function" ? r() : r);

const getSSRRenderer = lazyCachedFunction(async () => {
	
	const createSSRApp = await getServerEntry();
	if (!createSSRApp) {
		throw new Error("Server bundle is not available");
	}
	
	const precomputed = await getPrecomputedDependencies();
	
	const renderer = createRenderer(createSSRApp, {
		precomputed,
		manifest: undefined,
		renderToString: renderToString$1,
		buildAssetsURL
	});
	async function renderToString$1(input, context) {
		const html = await renderToString(input, context);
		return APP_ROOT_OPEN_TAG + html + APP_ROOT_CLOSE_TAG;
	}
	return renderer;
});

const getSPARenderer = lazyCachedFunction(async () => {
	const precomputed = await getPrecomputedDependencies();
	// @ts-expect-error virtual file
	const spaTemplate = await import('../virtual/_virtual_spa-template.mjs').then((r) => r.template).catch(() => "").then((r) => {
		{
			const APP_SPA_LOADER_OPEN_TAG = `<${appSpaLoaderTag}${propsToString(appSpaLoaderAttrs)}>`;
			const APP_SPA_LOADER_CLOSE_TAG = `</${appSpaLoaderTag}>`;
			const appTemplate = APP_ROOT_OPEN_TAG + APP_ROOT_CLOSE_TAG;
			const loaderTemplate = r ? APP_SPA_LOADER_OPEN_TAG + r + APP_SPA_LOADER_CLOSE_TAG : "";
			return appTemplate + loaderTemplate;
		}
	});
	
	const renderer = createRenderer(() => () => {}, {
		precomputed,
		manifest: undefined,
		renderToString: () => spaTemplate,
		buildAssetsURL
	});
	const result = await renderer.renderToString({});
	const renderToString = (ssrContext) => {
		const config = useRuntimeConfig(ssrContext.event);
		ssrContext.modules ||= new Set();
		ssrContext.payload.serverRendered = false;
		ssrContext.config = {
			public: config.public,
			app: config.app
		};
		return Promise.resolve(result);
	};
	return {
		rendererContext: renderer.rendererContext,
		renderToString
	};
});
function lazyCachedFunction(fn) {
	let res = null;
	return () => {
		if (res === null) {
			res = fn().catch((err) => {
				res = null;
				throw err;
			});
		}
		return res;
	};
}
function getRenderer(ssrContext) {
	return ssrContext.noSSR ? getSPARenderer() : getSSRRenderer();
}
// @ts-expect-error file will be produced after app build
const getSSRStyles = lazyCachedFunction(() => import('../build/styles.mjs').then((r) => r.default || r));

function renderPayloadJsonScript(opts) {
	const contents = opts.data ? encodeForwardSlashes(stringify(opts.data, opts.ssrContext["~payloadReducers"])) : "";
	const payload = {
		"type": "application/json",
		"innerHTML": contents,
		"data-nuxt-data": appId,
		"data-ssr": !(opts.ssrContext.noSSR)
	};
	{
		payload.id = "__NUXT_DATA__";
	}
	if (opts.src) {
		payload["data-src"] = opts.src;
	}
	const config = uneval(opts.ssrContext.config);
	return [payload, { innerHTML: `window.__NUXT__={};window.__NUXT__.config=${config}` }];
}

function encodeForwardSlashes(str) {
	return str.replaceAll("/", "\\u002F");
}

const unheadOptions = {
  disableDefaults: true,
};

function encodeEventPath(path) {
	const queryIndex = path.indexOf("?");
	if (queryIndex === -1) {
		return encodePath(path);
	}
	return encodePath(path.slice(0, queryIndex)) + path.slice(queryIndex);
}
function createSSRContext(event) {
	const url = encodeEventPath(event.path);
	const ssrContext = {
		url,
		event,
		runtimeConfig: useRuntimeConfig(event),
		noSSR: event.context.nuxt?.noSSR || (false),
		head: createHead(unheadOptions),
		error: false,
		nuxt: undefined,
		payload: {},
		["~payloadReducers"]: Object.create(null),
		modules: new Set()
	};
	return ssrContext;
}
function setSSRError(ssrContext, error) {
	ssrContext.error = true;
	ssrContext.payload = { error };
	ssrContext.url = error.url;
}

async function renderInlineStyles(usedModules) {
	const styleMap = await getSSRStyles();
	const inlinedStyles = new Set();
	for (const mod of usedModules) {
		if (mod in styleMap && styleMap[mod]) {
			for (const style of await styleMap[mod]()) {
				inlinedStyles.add(style);
			}
		}
	}
	return Array.from(inlinedStyles).map((style) => ({ innerHTML: style }));
}

const renderSSRHeadOptions = {"omitLineBreaks":true};

const entryIds = [];

// @ts-expect-error private property consumed by vite-generated url helpers
globalThis.__buildAssetsURL = buildAssetsURL;
// @ts-expect-error private property consumed by vite-generated url helpers
globalThis.__publicAssetsURL = publicAssetsURL;
const HAS_APP_TELEPORTS = !!(appTeleportAttrs.id);
const APP_TELEPORT_OPEN_TAG = HAS_APP_TELEPORTS ? `<${appTeleportTag}${propsToString(appTeleportAttrs)}>` : "";
const APP_TELEPORT_CLOSE_TAG = HAS_APP_TELEPORTS ? `</${appTeleportTag}>` : "";
const handler = defineRenderHandler((event) => {
	
	const ssrError = event.path.startsWith("/__nuxt_error") ? getQuery(event) : null;
	if (ssrError && !("__unenv__" in event.node.req)) {
		throw createError({
			status: 404,
			statusText: "Page Not Found: /__nuxt_error",
			message: "Page Not Found: /__nuxt_error"
		});
	}
	return renderRoute(event, ssrError);
});
async function renderRoute(event, ssrError) {
	const nitroApp = useNitroApp();
	
	const ssrContext = createSSRContext(event);
	
	const headEntryOptions = { mode: "server" };
	ssrContext.head.push(appHead, headEntryOptions);
	if (ssrError) {
		
		const status = ssrError.status || ssrError.statusCode;
		if (status) {
			
			ssrError.status = ssrError.statusCode = Number.parseInt(status);
		}
		if (typeof ssrError.data === "string") {
			try {
				ssrError.data = destr(ssrError.data);
			} catch {}
		}
		setSSRError(ssrContext, ssrError);
	}
	
	const routeOptions = getRouteRules(event);
	if (routeOptions.ssr === false) {
		ssrContext.noSSR = true;
	}
	
	!ssrContext.noSSR && (NUXT_RUNTIME_PAYLOAD_EXTRACTION);
	
	const renderer = await getRenderer(ssrContext);
	{
		for (const id of entryIds) {
			ssrContext.modules.add(id);
		}
	}
	const _rendered = await renderer.renderToString(ssrContext).catch(async (error) => {
		
		
		if ((ssrContext["~renderResponse"] || ssrContext._renderResponse) && error.message === "skipping render") {
			return {};
		}
		
		const _err = !ssrError && ssrContext.payload?.error || error;
		await ssrContext.nuxt?.hooks.callHook("app:error", _err);
		throw _err;
	});
	
	
	const inlinedStyles = !ssrContext["~renderResponse"] && !ssrContext._renderResponse && true ? await renderInlineStyles(ssrContext.modules ?? []) : [];
	await ssrContext.nuxt?.hooks.callHook("app:rendered", {
		ssrContext,
		renderResult: _rendered
	});
	if (ssrContext["~renderResponse"] || ssrContext._renderResponse) {
		
		return ssrContext["~renderResponse"] || ssrContext._renderResponse;
	}
	
	if (ssrContext.payload?.error && !ssrError) {
		throw ssrContext.payload.error;
	}
	const NO_SCRIPTS = routeOptions.noScripts;
	
	const { styles, scripts } = getRequestDependencies(ssrContext, renderer.rendererContext);
	if (ssrContext["~preloadManifest"] && !NO_SCRIPTS) {
		ssrContext.head.push({ link: [{
			rel: "preload",
			as: "fetch",
			fetchpriority: "low",
			crossorigin: "anonymous",
			href: buildAssetsURL(`builds/meta/${ssrContext.runtimeConfig.app.buildId}.json`)
		}] }, {
			...headEntryOptions,
			tagPriority: "low"
		});
	}
	
	if (inlinedStyles.length) {
		ssrContext.head.push({ style: inlinedStyles });
	}
	const link = [];
	for (const resource of Object.values(styles)) {
		
		
		
		link.push({
			rel: "stylesheet",
			href: renderer.rendererContext.buildAssetsURL(resource.file),
			crossorigin: ""
		});
	}
	if (link.length) {
		ssrContext.head.push({ link }, headEntryOptions);
	}
	if (!NO_SCRIPTS) {
		
		
		
		const dependencyOptions = ssrContext["~lazyHydratedModules"]?.size ? { exclude: ssrContext["~lazyHydratedModules"] } : undefined;
		const stylesheetHrefs = new Set(link.map((l) => l.href));
		ssrContext.head.push({ link: [...getPreloadLinks(ssrContext, renderer.rendererContext, dependencyOptions), ...getPrefetchLinks(ssrContext, renderer.rendererContext, dependencyOptions)].filter((l) => !stylesheetHrefs.has(l.href)) }, headEntryOptions);
		
		ssrContext.head.push({ script: renderPayloadJsonScript({
			ssrContext,
			data: ssrContext.payload
		})  }, {
			...headEntryOptions,
			
			tagPosition: "bodyClose",
			tagPriority: "high"
		});
	}
	
	if (!routeOptions.noScripts) {
		const tagPosition = "head";
		ssrContext.head.push({ script: Object.values(scripts).map((resource) => ({
			type: resource.module ? "module" : null,
			src: renderer.rendererContext.buildAssetsURL(resource.file),
			defer: resource.module ? null : true,
			
			
			tagPosition,
			crossorigin: ""
		})) }, headEntryOptions);
	}
	const { headTags, bodyTags, bodyTagsOpen, htmlAttrs, bodyAttrs } = await renderSSRHead(ssrContext.head, renderSSRHeadOptions);
	
	const htmlContext = {
		htmlAttrs: htmlAttrs ? [htmlAttrs] : [],
		head: normalizeChunks([headTags]),
		bodyAttrs: bodyAttrs ? [bodyAttrs] : [],
		bodyPrepend: normalizeChunks([bodyTagsOpen, ssrContext.teleports?.body]),
		body: [_rendered.html, APP_TELEPORT_OPEN_TAG + (HAS_APP_TELEPORTS ? joinTags([ssrContext.teleports?.[`#${appTeleportAttrs.id}`]]) : "") + APP_TELEPORT_CLOSE_TAG],
		bodyAppend: [bodyTags]
	};
	
	await nitroApp.hooks.callHook("render:html", htmlContext, { event });
	
	return {
		body: renderHTMLDocument(htmlContext),
		statusCode: getResponseStatus(event),
		statusMessage: getResponseStatusText(event),
		headers: {
			"content-type": "text/html;charset=utf-8",
			"x-powered-by": "Nuxt"
		}
	};
}
function normalizeChunks(chunks) {
	const result = [];
	for (const _chunk of chunks) {
		const chunk = _chunk?.trim();
		if (chunk) {
			result.push(chunk);
		}
	}
	return result;
}
function joinTags(tags) {
	return tags.join("");
}
function joinAttrs(chunks) {
	if (chunks.length === 0) {
		return "";
	}
	return " " + chunks.join(" ");
}
function renderHTMLDocument(html) {
	return "<!DOCTYPE html>" + `<html${joinAttrs(html.htmlAttrs)}>` + `<head>${joinTags(html.head)}</head>` + `<body${joinAttrs(html.bodyAttrs)}>${joinTags(html.bodyPrepend)}${joinTags(html.body)}${joinTags(html.bodyAppend)}</body>` + "</html>";
}

const renderer = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
	__proto__: null,
	default: handler
}, Symbol.toStringTag, { value: 'Module' }));

export { baseURL as b, headSymbol as h, publicAssetsURL as p, renderer as r, useHead as u };
//# sourceMappingURL=renderer.mjs.map
