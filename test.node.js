/* eslint-env mocha */

const assert = require('assert');
const util = require('util');
const sinon = require('sinon');
const debug = require('./src/node');

const formatWithOptionsSpy = sinon.spy(util, 'formatWithOptions');
beforeEach(() => {
	formatWithOptionsSpy.resetHistory();
});

describe('debug node', () => {
	describe('formatting options', () => {
		it('calls util.formatWithOptions', () => {
			debug.enable('*');
			const stdErrWriteStub = sinon.stub(process.stderr, 'write');
			const log = debug('formatting options');
			log('hello world');
			assert(util.formatWithOptions.callCount === 1);
			stdErrWriteStub.restore();
		});

		it('calls util.formatWithOptions with inspectOpts', () => {
			debug.enable('*');
			const options = {
				hideDate: true,
				colors: true,
				depth: 10,
				showHidden: true
			};
			Object.assign(debug.inspectOpts, options);
			const stdErrWriteStub = sinon.stub(process.stderr, 'write');
			const log = debug('format with inspectOpts');
			log('hello world2');
			assert.deepStrictEqual(util.formatWithOptions.getCall(0).args[0], options);
			stdErrWriteStub.restore();
		});

		it('does not let unused format specifiers consume the appended diff', () => {
			debug.enable('*');
			Object.assign(debug.inspectOpts, {hideDate: true, colors: true});
			const stdErrWriteStub = sinon.stub(process.stderr, 'write');
			const log = debug('unused specifier');
			log('%s');
			const output = stdErrWriteStub.getCall(0).args[0];
			stdErrWriteStub.restore();
			// The unused %s must remain in the output and not be replaced by
			// the appended diff timestamp (e.g. "+0ms").
			assert(/%s/.test(output), `expected literal %s in output, got: ${output}`);
		});
	});
});
