import { expect } from 'vitest'
const g = globalThis as unknown as { expect?: typeof expect; localStorage?: Storage }
g.expect = expect
import '@testing-library/jest-dom'
// Provide a simple localStorage polyfill for the test environment when missing
if (!g.localStorage) {
	const storage: Record<string, string> = {}
	g.localStorage = {
		getItem: (key: string) => (key in storage ? storage[key] : null),
		setItem: (key: string, value: string) => { storage[key] = String(value) },
		removeItem: (key: string) => { delete storage[key] },
		clear: () => { Object.keys(storage).forEach(k => delete storage[k]) },
	} as unknown as Storage
}

// Suppress known Vitest/worker DataCloneError messages during tests
if (typeof process !== 'undefined' && (process as any).on) {
	;(process as any).on('unhandledRejection', (err: any) => {
		try {
			if (err && err.name === 'DataCloneError') {
				// ignore serialization errors coming from Vite/Vitest RPC
				return
			}
		} catch (e) {
			// noop
		}
	})
}
