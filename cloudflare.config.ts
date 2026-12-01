import { bindings, defineConfig, exports } from "cf/config";

export default defineConfig({
	worker: {
		name: "purduesimulator",
		compatibilityDate: "2026-11-01",
		entrypoint: "worker/index.js",
		workersDev: true,
		domains: ["purduesimulator.com"],
		assets: {
			runWorkerFirst: [
				"/ws",
				"/api/*",
			],
		},
		env: {
			CAMPUS: bindings.durableObject({
				worker: "purduesimulator",
				exportName: "Campus",
			}),
			ASSETS: bindings.assets(),
		},
		exports: {
			Campus: exports.durableObject({
				storage: "sqlite",
			}),
		},
	},
});
