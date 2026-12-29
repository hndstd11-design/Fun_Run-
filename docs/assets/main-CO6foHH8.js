import { _ as createLucideIcon, a as registerParticipant, b as __commonJSMin, c as require_jsx_runtime, d as TriangleAlert, f as RefreshCw, g as CircleCheck, h as Download, i as fetchRegistrationSummary, l as EVENT_CONFIG, m as Lock, n as checkNipEligibility, o as resendWhatsAppNotification, p as MessageCircle, r as fetchCompanyLogoDataUrl, s as CompanyLogo, t as PanitiaApp, u as X, v as require_client, x as __toESM, y as require_react } from "./src-BuUC3Wf8.js";
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Calendar = createLucideIcon("calendar", [
	["path", {
		d: "M8 2v4",
		key: "1cmpym"
	}],
	["path", {
		d: "M16 2v4",
		key: "4m81vk"
	}],
	["rect", {
		width: "18",
		height: "18",
		x: "3",
		y: "4",
		rx: "2",
		key: "1hopcy"
	}],
	["path", {
		d: "M3 10h18",
		key: "8toen8"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var ChartColumn = createLucideIcon("chart-column", [
	["path", {
		d: "M3 3v16a2 2 0 0 0 2 2h16",
		key: "c24i48"
	}],
	["path", {
		d: "M18 17V9",
		key: "2bz60n"
	}],
	["path", {
		d: "M13 17V5",
		key: "1frdt8"
	}],
	["path", {
		d: "M8 17v-3",
		key: "17ska0"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Megaphone = createLucideIcon("megaphone", [
	["path", {
		d: "M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z",
		key: "q8bfy3"
	}],
	["path", {
		d: "M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14",
		key: "1853fq"
	}],
	["path", {
		d: "M8 6v8",
		key: "15ugcq"
	}]
]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Moon = createLucideIcon("moon", [["path", {
	d: "M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401",
	key: "kfwtm"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Plus = createLucideIcon("plus", [["path", {
	d: "M5 12h14",
	key: "1ays0h"
}], ["path", {
	d: "M12 5v14",
	key: "s699le"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Search = createLucideIcon("search", [["path", {
	d: "m21 21-4.34-4.34",
	key: "14j7rj"
}], ["circle", {
	cx: "11",
	cy: "11",
	r: "8",
	key: "4ej97u"
}]]);
/**
* @license lucide-react v0.546.0 - ISC
*
* This source code is licensed under the ISC license.
* See the LICENSE file in the root directory of this source tree.
*/
var Sparkles = createLucideIcon("sparkles", [
	["path", {
		d: "M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z",
		key: "1s2grr"
	}],
	["path", {
		d: "M20 2v4",
		key: "1rf3ol"
	}],
	["path", {
		d: "M22 4h-4",
		key: "gwowj6"
	}],
	["circle", {
		cx: "4",
		cy: "20",
		r: "2",
		key: "6kqj1y"
	}]
]);
// src/components/QuotaModal.tsx
var import_react = require_react();
var import_client = require_client();
var import_jsx_runtime = require_jsx_runtime();
function QuotaModal({ open, onClose, summary, loading }) {
	if (!open) return null;
	const maxTotal = summary?.maxTotalQuota ?? EVENT_CONFIG.maxTotalQuota;
	const registered = summary ? summary.totalRegistered : null;
	const remaining = summary ? summary.remainingQuota : null;
	const deadline = summary?.deadline || EVENT_CONFIG.registrationDeadline;
	const isClosed = Boolean(summary?.isClosed || remaining !== null && remaining <= 0);
	return /* @__PURE__ */ import_jsx_runtime.jsx("div", {
		className: "fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md transition-opacity duration-300",
		role: "dialog",
		"aria-modal": "true",
		"aria-labelledby": "quota-modal-title",
		children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: `rounded-3xl p-6 md:p-8 max-w-md w-full text-center space-y-5 relative overflow-hidden ${isClosed ? "glass-modal-closed" : "glass-modal"}`,
			children: [
				isClosed ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 text-xs font-extrabold uppercase tracking-wider",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Lock, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "PENDAFTARAN DITUTUP" })]
				}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-400/20 border border-amber-400/45 text-amber-300 text-xs font-extrabold uppercase tracking-wider",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(Megaphone, {
						className: "w-3.5 h-3.5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "INFORMASI KUOTA PENDAFTARAN" })]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
					id: "quota-modal-title",
					className: "text-xl md:text-2xl font-extrabold text-white leading-snug",
					children: "Fun Run Ramadhan 2027"
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "grid grid-cols-3 gap-2.5 text-center",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "p-3 rounded-2xl bg-white/10 border border-white/15",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-emerald-200/80 font-medium",
									children: "Total Kuota"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-2xl font-black text-white tabular-nums mt-0.5",
									children: maxTotal
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[10px] text-emerald-300",
									children: "Peserta"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/40",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-emerald-200 font-medium",
									children: "Sudah Daftar"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-2xl font-black text-emerald-300 tabular-nums mt-0.5",
									children: loading && registered === null ? "..." : registered ?? 0
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[10px] text-emerald-200/80",
									children: "Peserta"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: `p-3 rounded-2xl border ${isClosed ? "bg-rose-500/20 border-rose-400/45" : "bg-amber-400/20 border-amber-400/45"}`,
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: `text-[11px] font-medium ${isClosed ? "text-rose-200" : "text-amber-200"}`,
									children: "Sisa Kuota"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: `text-2xl font-black tabular-nums mt-0.5 ${isClosed ? "text-rose-300" : "text-amber-300"}`,
									children: loading && remaining === null ? "..." : remaining ?? maxTotal
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: `text-[10px] ${isClosed ? "text-rose-200/80" : "text-amber-200/80"}`,
									children: isClosed ? "Kuota Penuh" : "Slot Tersedia"
								})
							]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: `p-3.5 rounded-2xl border text-xs space-y-1 ${isClosed ? "bg-black/40 border-rose-400/40" : "bg-black/35 border-amber-400/35"}`,
					children: isClosed ? /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-rose-200 font-semibold uppercase tracking-wider text-[10px]",
							children: "Status Pendaftaran"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-base font-extrabold text-rose-300",
							children: [
								"Kuota ",
								maxTotal,
								" Peserta Terpenuhi"
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-[11px] text-emerald-100/80 pt-0.5 leading-relaxed",
							children: "Terima kasih atas antusiasme Anda. Pendaftaran Fun Run Ramadhan 2027 telah ditutup otomatis karena seluruh slot sudah terisi."
						})
					] }) : /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "text-emerald-200/80 font-semibold uppercase tracking-wider text-[10px]",
							children: "Batas Akhir Pendaftaran"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-base font-extrabold text-amber-300 inline-flex items-center justify-center gap-1.5",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Calendar, {
								className: "w-4 h-4 shrink-0",
								"aria-hidden": "true"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: deadline })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-[11px] text-emerald-100/75 pt-0.5",
							children: [
								"Kuota maksimal ",
								/* @__PURE__ */ import_jsx_runtime.jsxs("strong", {
									className: "text-white",
									children: [EVENT_CONFIG.maxQuotaPerNip, " orang per NIP"]
								}),
								". Pendaftaran ditutup otomatis jika kuota ",
								maxTotal,
								" peserta terpenuhi."
							]
						})
					] })
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: onClose,
					className: `w-full py-3.5 rounded-2xl font-extrabold text-sm shadow-lg transition cursor-pointer inline-flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 ${isClosed ? "bg-white/10 hover:bg-white/20 border border-white/20 text-white focus-visible:ring-rose-300" : "bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-emerald-950 focus-visible:ring-amber-300"}`,
					children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isClosed ? "Tutup Informasi" : "Lanjutkan ke Pendaftaran" }), !isClosed && /* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, {
						className: "w-4 h-4",
						"aria-hidden": "true"
					})]
				})
			]
		})
	});
}
// node_modules/qrcode/lib/can-promise.js
var require_can_promise = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = function() {
		return typeof Promise === "function" && Promise.prototype && Promise.prototype.then;
	};
}));
// node_modules/qrcode/lib/core/utils.js
var require_utils$1 = /* @__PURE__ */ __commonJSMin(((exports) => {
	var toSJISFunction;
	var CODEWORDS_COUNT = [
		0,
		26,
		44,
		70,
		100,
		134,
		172,
		196,
		242,
		292,
		346,
		404,
		466,
		532,
		581,
		655,
		733,
		815,
		901,
		991,
		1085,
		1156,
		1258,
		1364,
		1474,
		1588,
		1706,
		1828,
		1921,
		2051,
		2185,
		2323,
		2465,
		2611,
		2761,
		2876,
		3034,
		3196,
		3362,
		3532,
		3706
	];
	/**
	* Returns the QR Code size for the specified version
	*
	* @param  {Number} version QR Code version
	* @return {Number}         size of QR code
	*/
	exports.getSymbolSize = function getSymbolSize(version) {
		if (!version) throw new Error("\"version\" cannot be null or undefined");
		if (version < 1 || version > 40) throw new Error("\"version\" should be in range from 1 to 40");
		return version * 4 + 17;
	};
	/**
	* Returns the total number of codewords used to store data and EC information.
	*
	* @param  {Number} version QR Code version
	* @return {Number}         Data length in bits
	*/
	exports.getSymbolTotalCodewords = function getSymbolTotalCodewords(version) {
		return CODEWORDS_COUNT[version];
	};
	/**
	* Encode data with Bose-Chaudhuri-Hocquenghem
	*
	* @param  {Number} data Value to encode
	* @return {Number}      Encoded value
	*/
	exports.getBCHDigit = function(data) {
		let digit = 0;
		while (data !== 0) {
			digit++;
			data >>>= 1;
		}
		return digit;
	};
	exports.setToSJISFunction = function setToSJISFunction(f) {
		if (typeof f !== "function") throw new Error("\"toSJISFunc\" is not a valid function.");
		toSJISFunction = f;
	};
	exports.isKanjiModeEnabled = function() {
		return typeof toSJISFunction !== "undefined";
	};
	exports.toSJIS = function toSJIS(kanji) {
		return toSJISFunction(kanji);
	};
}));
// node_modules/qrcode/lib/core/error-correction-level.js
var require_error_correction_level = /* @__PURE__ */ __commonJSMin(((exports) => {
	exports.L = { bit: 1 };
	exports.M = { bit: 0 };
	exports.Q = { bit: 3 };
	exports.H = { bit: 2 };
	function fromString(string) {
		if (typeof string !== "string") throw new Error("Param is not a string");
		switch (string.toLowerCase()) {
			case "l":
			case "low": return exports.L;
			case "m":
			case "medium": return exports.M;
			case "q":
			case "quartile": return exports.Q;
			case "h":
			case "high": return exports.H;
			default: throw new Error("Unknown EC Level: " + string);
		}
	}
	exports.isValid = function isValid(level) {
		return level && typeof level.bit !== "undefined" && level.bit >= 0 && level.bit < 4;
	};
	exports.from = function from(value, defaultValue) {
		if (exports.isValid(value)) return value;
		try {
			return fromString(value);
		} catch (e) {
			return defaultValue;
		}
	};
}));
// node_modules/qrcode/lib/core/bit-buffer.js
var require_bit_buffer = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	function BitBuffer() {
		this.buffer = [];
		this.length = 0;
	}
	BitBuffer.prototype = {
		get: function(index) {
			const bufIndex = Math.floor(index / 8);
			return (this.buffer[bufIndex] >>> 7 - index % 8 & 1) === 1;
		},
		put: function(num, length) {
			for (let i = 0; i < length; i++) this.putBit((num >>> length - i - 1 & 1) === 1);
		},
		getLengthInBits: function() {
			return this.length;
		},
		putBit: function(bit) {
			const bufIndex = Math.floor(this.length / 8);
			if (this.buffer.length <= bufIndex) this.buffer.push(0);
			if (bit) this.buffer[bufIndex] |= 128 >>> this.length % 8;
			this.length++;
		}
	};
	module.exports = BitBuffer;
}));
// node_modules/qrcode/lib/core/bit-matrix.js
var require_bit_matrix = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* Helper class to handle QR Code symbol modules
	*
	* @param {Number} size Symbol size
	*/
	function BitMatrix(size) {
		if (!size || size < 1) throw new Error("BitMatrix size must be defined and greater than 0");
		this.size = size;
		this.data = new Uint8Array(size * size);
		this.reservedBit = new Uint8Array(size * size);
	}
	/**
	* Set bit value at specified location
	* If reserved flag is set, this bit will be ignored during masking process
	*
	* @param {Number}  row
	* @param {Number}  col
	* @param {Boolean} value
	* @param {Boolean} reserved
	*/
	BitMatrix.prototype.set = function(row, col, value, reserved) {
		const index = row * this.size + col;
		this.data[index] = value;
		if (reserved) this.reservedBit[index] = true;
	};
	/**
	* Returns bit value at specified location
	*
	* @param  {Number}  row
	* @param  {Number}  col
	* @return {Boolean}
	*/
	BitMatrix.prototype.get = function(row, col) {
		return this.data[row * this.size + col];
	};
	/**
	* Applies xor operator at specified location
	* (used during masking process)
	*
	* @param {Number}  row
	* @param {Number}  col
	* @param {Boolean} value
	*/
	BitMatrix.prototype.xor = function(row, col, value) {
		this.data[row * this.size + col] ^= value;
	};
	/**
	* Check if bit at specified location is reserved
	*
	* @param {Number}   row
	* @param {Number}   col
	* @return {Boolean}
	*/
	BitMatrix.prototype.isReserved = function(row, col) {
		return this.reservedBit[row * this.size + col];
	};
	module.exports = BitMatrix;
}));
// node_modules/qrcode/lib/core/alignment-pattern.js
var require_alignment_pattern = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Alignment pattern are fixed reference pattern in defined positions
	* in a matrix symbology, which enables the decode software to re-synchronise
	* the coordinate mapping of the image modules in the event of moderate amounts
	* of distortion of the image.
	*
	* Alignment patterns are present only in QR Code symbols of version 2 or larger
	* and their number depends on the symbol version.
	*/
	var getSymbolSize = require_utils$1().getSymbolSize;
	/**
	* Calculate the row/column coordinates of the center module of each alignment pattern
	* for the specified QR Code version.
	*
	* The alignment patterns are positioned symmetrically on either side of the diagonal
	* running from the top left corner of the symbol to the bottom right corner.
	*
	* Since positions are simmetrical only half of the coordinates are returned.
	* Each item of the array will represent in turn the x and y coordinate.
	* @see {@link getPositions}
	*
	* @param  {Number} version QR Code version
	* @return {Array}          Array of coordinate
	*/
	exports.getRowColCoords = function getRowColCoords(version) {
		if (version === 1) return [];
		const posCount = Math.floor(version / 7) + 2;
		const size = getSymbolSize(version);
		const intervals = size === 145 ? 26 : Math.ceil((size - 13) / (2 * posCount - 2)) * 2;
		const positions = [size - 7];
		for (let i = 1; i < posCount - 1; i++) positions[i] = positions[i - 1] - intervals;
		positions.push(6);
		return positions.reverse();
	};
	/**
	* Returns an array containing the positions of each alignment pattern.
	* Each array's element represent the center point of the pattern as (x, y) coordinates
	*
	* Coordinates are calculated expanding the row/column coordinates returned by {@link getRowColCoords}
	* and filtering out the items that overlaps with finder pattern
	*
	* @example
	* For a Version 7 symbol {@link getRowColCoords} returns values 6, 22 and 38.
	* The alignment patterns, therefore, are to be centered on (row, column)
	* positions (6,22), (22,6), (22,22), (22,38), (38,22), (38,38).
	* Note that the coordinates (6,6), (6,38), (38,6) are occupied by finder patterns
	* and are not therefore used for alignment patterns.
	*
	* let pos = getPositions(7)
	* // [[6,22], [22,6], [22,22], [22,38], [38,22], [38,38]]
	*
	* @param  {Number} version QR Code version
	* @return {Array}          Array of coordinates
	*/
	exports.getPositions = function getPositions(version) {
		const coords = [];
		const pos = exports.getRowColCoords(version);
		const posLength = pos.length;
		for (let i = 0; i < posLength; i++) for (let j = 0; j < posLength; j++) {
			if (i === 0 && j === 0 || i === 0 && j === posLength - 1 || i === posLength - 1 && j === 0) continue;
			coords.push([pos[i], pos[j]]);
		}
		return coords;
	};
}));
// node_modules/qrcode/lib/core/finder-pattern.js
var require_finder_pattern = /* @__PURE__ */ __commonJSMin(((exports) => {
	var getSymbolSize = require_utils$1().getSymbolSize;
	var FINDER_PATTERN_SIZE = 7;
	/**
	* Returns an array containing the positions of each finder pattern.
	* Each array's element represent the top-left point of the pattern as (x, y) coordinates
	*
	* @param  {Number} version QR Code version
	* @return {Array}          Array of coordinates
	*/
	exports.getPositions = function getPositions(version) {
		const size = getSymbolSize(version);
		return [
			[0, 0],
			[size - FINDER_PATTERN_SIZE, 0],
			[0, size - FINDER_PATTERN_SIZE]
		];
	};
}));
// node_modules/qrcode/lib/core/mask-pattern.js
var require_mask_pattern = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Data mask pattern reference
	* @type {Object}
	*/
	exports.Patterns = {
		PATTERN000: 0,
		PATTERN001: 1,
		PATTERN010: 2,
		PATTERN011: 3,
		PATTERN100: 4,
		PATTERN101: 5,
		PATTERN110: 6,
		PATTERN111: 7
	};
	/**
	* Weighted penalty scores for the undesirable features
	* @type {Object}
	*/
	var PenaltyScores = {
		N1: 3,
		N2: 3,
		N3: 40,
		N4: 10
	};
	/**
	* Check if mask pattern value is valid
	*
	* @param  {Number}  mask    Mask pattern
	* @return {Boolean}         true if valid, false otherwise
	*/
	exports.isValid = function isValid(mask) {
		return mask != null && mask !== "" && !isNaN(mask) && mask >= 0 && mask <= 7;
	};
	/**
	* Returns mask pattern from a value.
	* If value is not valid, returns undefined
	*
	* @param  {Number|String} value        Mask pattern value
	* @return {Number}                     Valid mask pattern or undefined
	*/
	exports.from = function from(value) {
		return exports.isValid(value) ? parseInt(value, 10) : void 0;
	};
	/**
	* Find adjacent modules in row/column with the same color
	* and assign a penalty value.
	*
	* Points: N1 + i
	* i is the amount by which the number of adjacent modules of the same color exceeds 5
	*/
	exports.getPenaltyN1 = function getPenaltyN1(data) {
		const size = data.size;
		let points = 0;
		let sameCountCol = 0;
		let sameCountRow = 0;
		let lastCol = null;
		let lastRow = null;
		for (let row = 0; row < size; row++) {
			sameCountCol = sameCountRow = 0;
			lastCol = lastRow = null;
			for (let col = 0; col < size; col++) {
				let module = data.get(row, col);
				if (module === lastCol) sameCountCol++;
				else {
					if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
					lastCol = module;
					sameCountCol = 1;
				}
				module = data.get(col, row);
				if (module === lastRow) sameCountRow++;
				else {
					if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
					lastRow = module;
					sameCountRow = 1;
				}
			}
			if (sameCountCol >= 5) points += PenaltyScores.N1 + (sameCountCol - 5);
			if (sameCountRow >= 5) points += PenaltyScores.N1 + (sameCountRow - 5);
		}
		return points;
	};
	/**
	* Find 2x2 blocks with the same color and assign a penalty value
	*
	* Points: N2 * (m - 1) * (n - 1)
	*/
	exports.getPenaltyN2 = function getPenaltyN2(data) {
		const size = data.size;
		let points = 0;
		for (let row = 0; row < size - 1; row++) for (let col = 0; col < size - 1; col++) {
			const last = data.get(row, col) + data.get(row, col + 1) + data.get(row + 1, col) + data.get(row + 1, col + 1);
			if (last === 4 || last === 0) points++;
		}
		return points * PenaltyScores.N2;
	};
	/**
	* Find 1:1:3:1:1 ratio (dark:light:dark:light:dark) pattern in row/column,
	* preceded or followed by light area 4 modules wide
	*
	* Points: N3 * number of pattern found
	*/
	exports.getPenaltyN3 = function getPenaltyN3(data) {
		const size = data.size;
		let points = 0;
		let bitsCol = 0;
		let bitsRow = 0;
		for (let row = 0; row < size; row++) {
			bitsCol = bitsRow = 0;
			for (let col = 0; col < size; col++) {
				bitsCol = bitsCol << 1 & 2047 | data.get(row, col);
				if (col >= 10 && (bitsCol === 1488 || bitsCol === 93)) points++;
				bitsRow = bitsRow << 1 & 2047 | data.get(col, row);
				if (col >= 10 && (bitsRow === 1488 || bitsRow === 93)) points++;
			}
		}
		return points * PenaltyScores.N3;
	};
	/**
	* Calculate proportion of dark modules in entire symbol
	*
	* Points: N4 * k
	*
	* k is the rating of the deviation of the proportion of dark modules
	* in the symbol from 50% in steps of 5%
	*/
	exports.getPenaltyN4 = function getPenaltyN4(data) {
		let darkCount = 0;
		const modulesCount = data.data.length;
		for (let i = 0; i < modulesCount; i++) darkCount += data.data[i];
		return Math.abs(Math.ceil(darkCount * 100 / modulesCount / 5) - 10) * PenaltyScores.N4;
	};
	/**
	* Return mask value at given position
	*
	* @param  {Number} maskPattern Pattern reference value
	* @param  {Number} i           Row
	* @param  {Number} j           Column
	* @return {Boolean}            Mask value
	*/
	function getMaskAt(maskPattern, i, j) {
		switch (maskPattern) {
			case exports.Patterns.PATTERN000: return (i + j) % 2 === 0;
			case exports.Patterns.PATTERN001: return i % 2 === 0;
			case exports.Patterns.PATTERN010: return j % 3 === 0;
			case exports.Patterns.PATTERN011: return (i + j) % 3 === 0;
			case exports.Patterns.PATTERN100: return (Math.floor(i / 2) + Math.floor(j / 3)) % 2 === 0;
			case exports.Patterns.PATTERN101: return i * j % 2 + i * j % 3 === 0;
			case exports.Patterns.PATTERN110: return (i * j % 2 + i * j % 3) % 2 === 0;
			case exports.Patterns.PATTERN111: return (i * j % 3 + (i + j) % 2) % 2 === 0;
			default: throw new Error("bad maskPattern:" + maskPattern);
		}
	}
	/**
	* Apply a mask pattern to a BitMatrix
	*
	* @param  {Number}    pattern Pattern reference number
	* @param  {BitMatrix} data    BitMatrix data
	*/
	exports.applyMask = function applyMask(pattern, data) {
		const size = data.size;
		for (let col = 0; col < size; col++) for (let row = 0; row < size; row++) {
			if (data.isReserved(row, col)) continue;
			data.xor(row, col, getMaskAt(pattern, row, col));
		}
	};
	/**
	* Returns the best mask pattern for data
	*
	* @param  {BitMatrix} data
	* @return {Number} Mask pattern reference number
	*/
	exports.getBestMask = function getBestMask(data, setupFormatFunc) {
		const numPatterns = Object.keys(exports.Patterns).length;
		let bestPattern = 0;
		let lowerPenalty = 1e400;
		for (let p = 0; p < numPatterns; p++) {
			setupFormatFunc(p);
			exports.applyMask(p, data);
			const penalty = exports.getPenaltyN1(data) + exports.getPenaltyN2(data) + exports.getPenaltyN3(data) + exports.getPenaltyN4(data);
			exports.applyMask(p, data);
			if (penalty < lowerPenalty) {
				lowerPenalty = penalty;
				bestPattern = p;
			}
		}
		return bestPattern;
	};
}));
// node_modules/qrcode/lib/core/error-correction-code.js
var require_error_correction_code = /* @__PURE__ */ __commonJSMin(((exports) => {
	var ECLevel = require_error_correction_level();
	var EC_BLOCKS_TABLE = [
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		1,
		2,
		2,
		1,
		2,
		2,
		4,
		1,
		2,
		4,
		4,
		2,
		4,
		4,
		4,
		2,
		4,
		6,
		5,
		2,
		4,
		6,
		6,
		2,
		5,
		8,
		8,
		4,
		5,
		8,
		8,
		4,
		5,
		8,
		11,
		4,
		8,
		10,
		11,
		4,
		9,
		12,
		16,
		4,
		9,
		16,
		16,
		6,
		10,
		12,
		18,
		6,
		10,
		17,
		16,
		6,
		11,
		16,
		19,
		6,
		13,
		18,
		21,
		7,
		14,
		21,
		25,
		8,
		16,
		20,
		25,
		8,
		17,
		23,
		25,
		9,
		17,
		23,
		34,
		9,
		18,
		25,
		30,
		10,
		20,
		27,
		32,
		12,
		21,
		29,
		35,
		12,
		23,
		34,
		37,
		12,
		25,
		34,
		40,
		13,
		26,
		35,
		42,
		14,
		28,
		38,
		45,
		15,
		29,
		40,
		48,
		16,
		31,
		43,
		51,
		17,
		33,
		45,
		54,
		18,
		35,
		48,
		57,
		19,
		37,
		51,
		60,
		19,
		38,
		53,
		63,
		20,
		40,
		56,
		66,
		21,
		43,
		59,
		70,
		22,
		45,
		62,
		74,
		24,
		47,
		65,
		77,
		25,
		49,
		68,
		81
	];
	var EC_CODEWORDS_TABLE = [
		7,
		10,
		13,
		17,
		10,
		16,
		22,
		28,
		15,
		26,
		36,
		44,
		20,
		36,
		52,
		64,
		26,
		48,
		72,
		88,
		36,
		64,
		96,
		112,
		40,
		72,
		108,
		130,
		48,
		88,
		132,
		156,
		60,
		110,
		160,
		192,
		72,
		130,
		192,
		224,
		80,
		150,
		224,
		264,
		96,
		176,
		260,
		308,
		104,
		198,
		288,
		352,
		120,
		216,
		320,
		384,
		132,
		240,
		360,
		432,
		144,
		280,
		408,
		480,
		168,
		308,
		448,
		532,
		180,
		338,
		504,
		588,
		196,
		364,
		546,
		650,
		224,
		416,
		600,
		700,
		224,
		442,
		644,
		750,
		252,
		476,
		690,
		816,
		270,
		504,
		750,
		900,
		300,
		560,
		810,
		960,
		312,
		588,
		870,
		1050,
		336,
		644,
		952,
		1110,
		360,
		700,
		1020,
		1200,
		390,
		728,
		1050,
		1260,
		420,
		784,
		1140,
		1350,
		450,
		812,
		1200,
		1440,
		480,
		868,
		1290,
		1530,
		510,
		924,
		1350,
		1620,
		540,
		980,
		1440,
		1710,
		570,
		1036,
		1530,
		1800,
		570,
		1064,
		1590,
		1890,
		600,
		1120,
		1680,
		1980,
		630,
		1204,
		1770,
		2100,
		660,
		1260,
		1860,
		2220,
		720,
		1316,
		1950,
		2310,
		750,
		1372,
		2040,
		2430
	];
	/**
	* Returns the number of error correction block that the QR Code should contain
	* for the specified version and error correction level.
	*
	* @param  {Number} version              QR Code version
	* @param  {Number} errorCorrectionLevel Error correction level
	* @return {Number}                      Number of error correction blocks
	*/
	exports.getBlocksCount = function getBlocksCount(version, errorCorrectionLevel) {
		switch (errorCorrectionLevel) {
			case ECLevel.L: return EC_BLOCKS_TABLE[(version - 1) * 4 + 0];
			case ECLevel.M: return EC_BLOCKS_TABLE[(version - 1) * 4 + 1];
			case ECLevel.Q: return EC_BLOCKS_TABLE[(version - 1) * 4 + 2];
			case ECLevel.H: return EC_BLOCKS_TABLE[(version - 1) * 4 + 3];
			default: return;
		}
	};
	/**
	* Returns the number of error correction codewords to use for the specified
	* version and error correction level.
	*
	* @param  {Number} version              QR Code version
	* @param  {Number} errorCorrectionLevel Error correction level
	* @return {Number}                      Number of error correction codewords
	*/
	exports.getTotalCodewordsCount = function getTotalCodewordsCount(version, errorCorrectionLevel) {
		switch (errorCorrectionLevel) {
			case ECLevel.L: return EC_CODEWORDS_TABLE[(version - 1) * 4 + 0];
			case ECLevel.M: return EC_CODEWORDS_TABLE[(version - 1) * 4 + 1];
			case ECLevel.Q: return EC_CODEWORDS_TABLE[(version - 1) * 4 + 2];
			case ECLevel.H: return EC_CODEWORDS_TABLE[(version - 1) * 4 + 3];
			default: return;
		}
	};
}));
// node_modules/qrcode/lib/core/galois-field.js
var require_galois_field = /* @__PURE__ */ __commonJSMin(((exports) => {
	var EXP_TABLE = /* @__PURE__ */ new Uint8Array(512);
	var LOG_TABLE = /* @__PURE__ */ new Uint8Array(256) /**
	* Precompute the log and anti-log tables for faster computation later
	*
	* For each possible value in the galois field 2^8, we will pre-compute
	* the logarithm and anti-logarithm (exponential) of this value
	*
	* ref {@link https://en.wikiversity.org/wiki/Reed%E2%80%93Solomon_codes_for_coders#Introduction_to_mathematical_fields}
	*/;
	(function initTables() {
		let x = 1;
		for (let i = 0; i < 255; i++) {
			EXP_TABLE[i] = x;
			LOG_TABLE[x] = i;
			x <<= 1;
			if (x & 256) x ^= 285;
		}
		for (let i = 255; i < 512; i++) EXP_TABLE[i] = EXP_TABLE[i - 255];
	})();
	/**
	* Returns log value of n inside Galois Field
	*
	* @param  {Number} n
	* @return {Number}
	*/
	exports.log = function log(n) {
		if (n < 1) throw new Error("log(" + n + ")");
		return LOG_TABLE[n];
	};
	/**
	* Returns anti-log value of n inside Galois Field
	*
	* @param  {Number} n
	* @return {Number}
	*/
	exports.exp = function exp(n) {
		return EXP_TABLE[n];
	};
	/**
	* Multiplies two number inside Galois Field
	*
	* @param  {Number} x
	* @param  {Number} y
	* @return {Number}
	*/
	exports.mul = function mul(x, y) {
		if (x === 0 || y === 0) return 0;
		return EXP_TABLE[LOG_TABLE[x] + LOG_TABLE[y]];
	};
}));
// node_modules/qrcode/lib/core/polynomial.js
var require_polynomial = /* @__PURE__ */ __commonJSMin(((exports) => {
	var GF = require_galois_field();
	/**
	* Multiplies two polynomials inside Galois Field
	*
	* @param  {Uint8Array} p1 Polynomial
	* @param  {Uint8Array} p2 Polynomial
	* @return {Uint8Array}    Product of p1 and p2
	*/
	exports.mul = function mul(p1, p2) {
		const coeff = new Uint8Array(p1.length + p2.length - 1);
		for (let i = 0; i < p1.length; i++) for (let j = 0; j < p2.length; j++) coeff[i + j] ^= GF.mul(p1[i], p2[j]);
		return coeff;
	};
	/**
	* Calculate the remainder of polynomials division
	*
	* @param  {Uint8Array} divident Polynomial
	* @param  {Uint8Array} divisor  Polynomial
	* @return {Uint8Array}          Remainder
	*/
	exports.mod = function mod(divident, divisor) {
		let result = new Uint8Array(divident);
		while (result.length - divisor.length >= 0) {
			const coeff = result[0];
			for (let i = 0; i < divisor.length; i++) result[i] ^= GF.mul(divisor[i], coeff);
			let offset = 0;
			while (offset < result.length && result[offset] === 0) offset++;
			result = result.slice(offset);
		}
		return result;
	};
	/**
	* Generate an irreducible generator polynomial of specified degree
	* (used by Reed-Solomon encoder)
	*
	* @param  {Number} degree Degree of the generator polynomial
	* @return {Uint8Array}    Buffer containing polynomial coefficients
	*/
	exports.generateECPolynomial = function generateECPolynomial(degree) {
		let poly = new Uint8Array([1]);
		for (let i = 0; i < degree; i++) poly = exports.mul(poly, new Uint8Array([1, GF.exp(i)]));
		return poly;
	};
}));
// node_modules/qrcode/lib/core/reed-solomon-encoder.js
var require_reed_solomon_encoder = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Polynomial = require_polynomial();
	function ReedSolomonEncoder(degree) {
		this.genPoly = void 0;
		this.degree = degree;
		if (this.degree) this.initialize(this.degree);
	}
	/**
	* Initialize the encoder.
	* The input param should correspond to the number of error correction codewords.
	*
	* @param  {Number} degree
	*/
	ReedSolomonEncoder.prototype.initialize = function initialize(degree) {
		this.degree = degree;
		this.genPoly = Polynomial.generateECPolynomial(this.degree);
	};
	/**
	* Encodes a chunk of data
	*
	* @param  {Uint8Array} data Buffer containing input data
	* @return {Uint8Array}      Buffer containing encoded data
	*/
	ReedSolomonEncoder.prototype.encode = function encode(data) {
		if (!this.genPoly) throw new Error("Encoder not initialized");
		const paddedData = new Uint8Array(data.length + this.degree);
		paddedData.set(data);
		const remainder = Polynomial.mod(paddedData, this.genPoly);
		const start = this.degree - remainder.length;
		if (start > 0) {
			const buff = new Uint8Array(this.degree);
			buff.set(remainder, start);
			return buff;
		}
		return remainder;
	};
	module.exports = ReedSolomonEncoder;
}));
// node_modules/qrcode/lib/core/version-check.js
var require_version_check = /* @__PURE__ */ __commonJSMin(((exports) => {
	/**
	* Check if QR Code version is valid
	*
	* @param  {Number}  version QR Code version
	* @return {Boolean}         true if valid version, false otherwise
	*/
	exports.isValid = function isValid(version) {
		return !isNaN(version) && version >= 1 && version <= 40;
	};
}));
// node_modules/qrcode/lib/core/regex.js
var require_regex = /* @__PURE__ */ __commonJSMin(((exports) => {
	var numeric = "[0-9]+";
	var alphanumeric = "[A-Z $%*+\\-./:]+";
	var kanji = "(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";
	kanji = kanji.replace(/u/g, "\\u");
	var byte = "(?:(?![A-Z0-9 $%*+\\-./:]|" + kanji + ")(?:.|[\r\n]))+";
	exports.KANJI = new RegExp(kanji, "g");
	exports.BYTE_KANJI = /* @__PURE__ */ new RegExp("[^A-Z0-9 $%*+\\-./:]+", "g");
	exports.BYTE = new RegExp(byte, "g");
	exports.NUMERIC = new RegExp(numeric, "g");
	exports.ALPHANUMERIC = new RegExp(alphanumeric, "g");
	var TEST_KANJI = new RegExp("^" + kanji + "$");
	var TEST_NUMERIC = /* @__PURE__ */ new RegExp("^[0-9]+$");
	var TEST_ALPHANUMERIC = /* @__PURE__ */ new RegExp("^[A-Z0-9 $%*+\\-./:]+$");
	exports.testKanji = function testKanji(str) {
		return TEST_KANJI.test(str);
	};
	exports.testNumeric = function testNumeric(str) {
		return TEST_NUMERIC.test(str);
	};
	exports.testAlphanumeric = function testAlphanumeric(str) {
		return TEST_ALPHANUMERIC.test(str);
	};
}));
// node_modules/qrcode/lib/core/mode.js
var require_mode = /* @__PURE__ */ __commonJSMin(((exports) => {
	var VersionCheck = require_version_check();
	var Regex = require_regex();
	/**
	* Numeric mode encodes data from the decimal digit set (0 - 9)
	* (byte values 30HEX to 39HEX).
	* Normally, 3 data characters are represented by 10 bits.
	*
	* @type {Object}
	*/
	exports.NUMERIC = {
		id: "Numeric",
		bit: 1,
		ccBits: [
			10,
			12,
			14
		]
	};
	/**
	* Alphanumeric mode encodes data from a set of 45 characters,
	* i.e. 10 numeric digits (0 - 9),
	*      26 alphabetic characters (A - Z),
	*   and 9 symbols (SP, $, %, *, +, -, ., /, :).
	* Normally, two input characters are represented by 11 bits.
	*
	* @type {Object}
	*/
	exports.ALPHANUMERIC = {
		id: "Alphanumeric",
		bit: 2,
		ccBits: [
			9,
			11,
			13
		]
	};
	/**
	* In byte mode, data is encoded at 8 bits per character.
	*
	* @type {Object}
	*/
	exports.BYTE = {
		id: "Byte",
		bit: 4,
		ccBits: [
			8,
			16,
			16
		]
	};
	/**
	* The Kanji mode efficiently encodes Kanji characters in accordance with
	* the Shift JIS system based on JIS X 0208.
	* The Shift JIS values are shifted from the JIS X 0208 values.
	* JIS X 0208 gives details of the shift coded representation.
	* Each two-byte character value is compacted to a 13-bit binary codeword.
	*
	* @type {Object}
	*/
	exports.KANJI = {
		id: "Kanji",
		bit: 8,
		ccBits: [
			8,
			10,
			12
		]
	};
	/**
	* Mixed mode will contain a sequences of data in a combination of any of
	* the modes described above
	*
	* @type {Object}
	*/
	exports.MIXED = { bit: -1 };
	/**
	* Returns the number of bits needed to store the data length
	* according to QR Code specifications.
	*
	* @param  {Mode}   mode    Data mode
	* @param  {Number} version QR Code version
	* @return {Number}         Number of bits
	*/
	exports.getCharCountIndicator = function getCharCountIndicator(mode, version) {
		if (!mode.ccBits) throw new Error("Invalid mode: " + mode);
		if (!VersionCheck.isValid(version)) throw new Error("Invalid version: " + version);
		if (version >= 1 && version < 10) return mode.ccBits[0];
		else if (version < 27) return mode.ccBits[1];
		return mode.ccBits[2];
	};
	/**
	* Returns the most efficient mode to store the specified data
	*
	* @param  {String} dataStr Input data string
	* @return {Mode}           Best mode
	*/
	exports.getBestModeForData = function getBestModeForData(dataStr) {
		if (Regex.testNumeric(dataStr)) return exports.NUMERIC;
		else if (Regex.testAlphanumeric(dataStr)) return exports.ALPHANUMERIC;
		else if (Regex.testKanji(dataStr)) return exports.KANJI;
		else return exports.BYTE;
	};
	/**
	* Return mode name as string
	*
	* @param {Mode} mode Mode object
	* @returns {String}  Mode name
	*/
	exports.toString = function toString(mode) {
		if (mode && mode.id) return mode.id;
		throw new Error("Invalid mode");
	};
	/**
	* Check if input param is a valid mode object
	*
	* @param   {Mode}    mode Mode object
	* @returns {Boolean} True if valid mode, false otherwise
	*/
	exports.isValid = function isValid(mode) {
		return mode && mode.bit && mode.ccBits;
	};
	/**
	* Get mode object from its name
	*
	* @param   {String} string Mode name
	* @returns {Mode}          Mode object
	*/
	function fromString(string) {
		if (typeof string !== "string") throw new Error("Param is not a string");
		switch (string.toLowerCase()) {
			case "numeric": return exports.NUMERIC;
			case "alphanumeric": return exports.ALPHANUMERIC;
			case "kanji": return exports.KANJI;
			case "byte": return exports.BYTE;
			default: throw new Error("Unknown mode: " + string);
		}
	}
	/**
	* Returns mode from a value.
	* If value is not a valid mode, returns defaultValue
	*
	* @param  {Mode|String} value        Encoding mode
	* @param  {Mode}        defaultValue Fallback value
	* @return {Mode}                     Encoding mode
	*/
	exports.from = function from(value, defaultValue) {
		if (exports.isValid(value)) return value;
		try {
			return fromString(value);
		} catch (e) {
			return defaultValue;
		}
	};
}));
// node_modules/qrcode/lib/core/version.js
var require_version = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Utils = require_utils$1();
	var ECCode = require_error_correction_code();
	var ECLevel = require_error_correction_level();
	var Mode = require_mode();
	var VersionCheck = require_version_check();
	var G18 = 7973;
	var G18_BCH = Utils.getBCHDigit(G18);
	function getBestVersionForDataLength(mode, length, errorCorrectionLevel) {
		for (let currentVersion = 1; currentVersion <= 40; currentVersion++) if (length <= exports.getCapacity(currentVersion, errorCorrectionLevel, mode)) return currentVersion;
	}
	function getReservedBitsCount(mode, version) {
		return Mode.getCharCountIndicator(mode, version) + 4;
	}
	function getTotalBitsFromDataArray(segments, version) {
		let totalBits = 0;
		segments.forEach(function(data) {
			const reservedBits = getReservedBitsCount(data.mode, version);
			totalBits += reservedBits + data.getBitsLength();
		});
		return totalBits;
	}
	function getBestVersionForMixedData(segments, errorCorrectionLevel) {
		for (let currentVersion = 1; currentVersion <= 40; currentVersion++) if (getTotalBitsFromDataArray(segments, currentVersion) <= exports.getCapacity(currentVersion, errorCorrectionLevel, Mode.MIXED)) return currentVersion;
	}
	/**
	* Returns version number from a value.
	* If value is not a valid version, returns defaultValue
	*
	* @param  {Number|String} value        QR Code version
	* @param  {Number}        defaultValue Fallback value
	* @return {Number}                     QR Code version number
	*/
	exports.from = function from(value, defaultValue) {
		if (VersionCheck.isValid(value)) return parseInt(value, 10);
		return defaultValue;
	};
	/**
	* Returns how much data can be stored with the specified QR code version
	* and error correction level
	*
	* @param  {Number} version              QR Code version (1-40)
	* @param  {Number} errorCorrectionLevel Error correction level
	* @param  {Mode}   mode                 Data mode
	* @return {Number}                      Quantity of storable data
	*/
	exports.getCapacity = function getCapacity(version, errorCorrectionLevel, mode) {
		if (!VersionCheck.isValid(version)) throw new Error("Invalid QR Code version");
		if (typeof mode === "undefined") mode = Mode.BYTE;
		const dataTotalCodewordsBits = (Utils.getSymbolTotalCodewords(version) - ECCode.getTotalCodewordsCount(version, errorCorrectionLevel)) * 8;
		if (mode === Mode.MIXED) return dataTotalCodewordsBits;
		const usableBits = dataTotalCodewordsBits - getReservedBitsCount(mode, version);
		switch (mode) {
			case Mode.NUMERIC: return Math.floor(usableBits / 10 * 3);
			case Mode.ALPHANUMERIC: return Math.floor(usableBits / 11 * 2);
			case Mode.KANJI: return Math.floor(usableBits / 13);
			case Mode.BYTE:
			default: return Math.floor(usableBits / 8);
		}
	};
	/**
	* Returns the minimum version needed to contain the amount of data
	*
	* @param  {Segment} data                    Segment of data
	* @param  {Number} [errorCorrectionLevel=H] Error correction level
	* @param  {Mode} mode                       Data mode
	* @return {Number}                          QR Code version
	*/
	exports.getBestVersionForData = function getBestVersionForData(data, errorCorrectionLevel) {
		let seg;
		const ecl = ECLevel.from(errorCorrectionLevel, ECLevel.M);
		if (Array.isArray(data)) {
			if (data.length > 1) return getBestVersionForMixedData(data, ecl);
			if (data.length === 0) return 1;
			seg = data[0];
		} else seg = data;
		return getBestVersionForDataLength(seg.mode, seg.getLength(), ecl);
	};
	/**
	* Returns version information with relative error correction bits
	*
	* The version information is included in QR Code symbols of version 7 or larger.
	* It consists of an 18-bit sequence containing 6 data bits,
	* with 12 error correction bits calculated using the (18, 6) Golay code.
	*
	* @param  {Number} version QR Code version
	* @return {Number}         Encoded version info bits
	*/
	exports.getEncodedBits = function getEncodedBits(version) {
		if (!VersionCheck.isValid(version) || version < 7) throw new Error("Invalid QR Code version");
		let d = version << 12;
		while (Utils.getBCHDigit(d) - G18_BCH >= 0) d ^= G18 << Utils.getBCHDigit(d) - G18_BCH;
		return version << 12 | d;
	};
}));
// node_modules/qrcode/lib/core/format-info.js
var require_format_info = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Utils = require_utils$1();
	var G15 = 1335;
	var G15_MASK = 21522;
	var G15_BCH = Utils.getBCHDigit(G15);
	/**
	* Returns format information with relative error correction bits
	*
	* The format information is a 15-bit sequence containing 5 data bits,
	* with 10 error correction bits calculated using the (15, 5) BCH code.
	*
	* @param  {Number} errorCorrectionLevel Error correction level
	* @param  {Number} mask                 Mask pattern
	* @return {Number}                      Encoded format information bits
	*/
	exports.getEncodedBits = function getEncodedBits(errorCorrectionLevel, mask) {
		const data = errorCorrectionLevel.bit << 3 | mask;
		let d = data << 10;
		while (Utils.getBCHDigit(d) - G15_BCH >= 0) d ^= G15 << Utils.getBCHDigit(d) - G15_BCH;
		return (data << 10 | d) ^ G15_MASK;
	};
}));
// node_modules/qrcode/lib/core/numeric-data.js
var require_numeric_data = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Mode = require_mode();
	function NumericData(data) {
		this.mode = Mode.NUMERIC;
		this.data = data.toString();
	}
	NumericData.getBitsLength = function getBitsLength(length) {
		return 10 * Math.floor(length / 3) + (length % 3 ? length % 3 * 3 + 1 : 0);
	};
	NumericData.prototype.getLength = function getLength() {
		return this.data.length;
	};
	NumericData.prototype.getBitsLength = function getBitsLength() {
		return NumericData.getBitsLength(this.data.length);
	};
	NumericData.prototype.write = function write(bitBuffer) {
		let i, group, value;
		for (i = 0; i + 3 <= this.data.length; i += 3) {
			group = this.data.substr(i, 3);
			value = parseInt(group, 10);
			bitBuffer.put(value, 10);
		}
		const remainingNum = this.data.length - i;
		if (remainingNum > 0) {
			group = this.data.substr(i);
			value = parseInt(group, 10);
			bitBuffer.put(value, remainingNum * 3 + 1);
		}
	};
	module.exports = NumericData;
}));
// node_modules/qrcode/lib/core/alphanumeric-data.js
var require_alphanumeric_data = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Mode = require_mode();
	/**
	* Array of characters available in alphanumeric mode
	*
	* As per QR Code specification, to each character
	* is assigned a value from 0 to 44 which in this case coincides
	* with the array index
	*
	* @type {Array}
	*/
	var ALPHA_NUM_CHARS = [
		"0",
		"1",
		"2",
		"3",
		"4",
		"5",
		"6",
		"7",
		"8",
		"9",
		"A",
		"B",
		"C",
		"D",
		"E",
		"F",
		"G",
		"H",
		"I",
		"J",
		"K",
		"L",
		"M",
		"N",
		"O",
		"P",
		"Q",
		"R",
		"S",
		"T",
		"U",
		"V",
		"W",
		"X",
		"Y",
		"Z",
		" ",
		"$",
		"%",
		"*",
		"+",
		"-",
		".",
		"/",
		":"
	];
	function AlphanumericData(data) {
		this.mode = Mode.ALPHANUMERIC;
		this.data = data;
	}
	AlphanumericData.getBitsLength = function getBitsLength(length) {
		return 11 * Math.floor(length / 2) + 6 * (length % 2);
	};
	AlphanumericData.prototype.getLength = function getLength() {
		return this.data.length;
	};
	AlphanumericData.prototype.getBitsLength = function getBitsLength() {
		return AlphanumericData.getBitsLength(this.data.length);
	};
	AlphanumericData.prototype.write = function write(bitBuffer) {
		let i = 0;
		for (; i + 2 <= this.data.length; i += 2) {
			let value = ALPHA_NUM_CHARS.indexOf(this.data[i]) * 45;
			value += ALPHA_NUM_CHARS.indexOf(this.data[i + 1]);
			bitBuffer.put(value, 11);
		}
		if (this.data.length % 2) bitBuffer.put(ALPHA_NUM_CHARS.indexOf(this.data[i]), 6);
	};
	module.exports = AlphanumericData;
}));
// node_modules/qrcode/lib/core/byte-data.js
var require_byte_data = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Mode = require_mode();
	function ByteData(data) {
		this.mode = Mode.BYTE;
		if (typeof data === "string") this.data = new TextEncoder().encode(data);
		else this.data = new Uint8Array(data);
	}
	ByteData.getBitsLength = function getBitsLength(length) {
		return length * 8;
	};
	ByteData.prototype.getLength = function getLength() {
		return this.data.length;
	};
	ByteData.prototype.getBitsLength = function getBitsLength() {
		return ByteData.getBitsLength(this.data.length);
	};
	ByteData.prototype.write = function(bitBuffer) {
		for (let i = 0, l = this.data.length; i < l; i++) bitBuffer.put(this.data[i], 8);
	};
	module.exports = ByteData;
}));
// node_modules/qrcode/lib/core/kanji-data.js
var require_kanji_data = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Mode = require_mode();
	var Utils = require_utils$1();
	function KanjiData(data) {
		this.mode = Mode.KANJI;
		this.data = data;
	}
	KanjiData.getBitsLength = function getBitsLength(length) {
		return length * 13;
	};
	KanjiData.prototype.getLength = function getLength() {
		return this.data.length;
	};
	KanjiData.prototype.getBitsLength = function getBitsLength() {
		return KanjiData.getBitsLength(this.data.length);
	};
	KanjiData.prototype.write = function(bitBuffer) {
		let i = 0;
		for (; i < this.data.length; i++) {
			let value = Utils.toSJIS(this.data[i]);
			if (value >= 33088 && value <= 40956) value -= 33088;
			else if (value >= 57408 && value <= 60351) value -= 49472;
			else throw new Error("Invalid SJIS character: " + this.data[i] + "\nMake sure your charset is UTF-8");
			value = (value >>> 8 & 255) * 192 + (value & 255);
			bitBuffer.put(value, 13);
		}
	};
	module.exports = KanjiData;
}));
// node_modules/dijkstrajs/dijkstra.js
var require_dijkstra = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	/******************************************************************************
	* Created 2008-08-19.
	*
	* Dijkstra path-finding functions. Adapted from the Dijkstar Python project.
	*
	* Copyright (C) 2008
	*   Wyatt Baldwin <self@wyattbaldwin.com>
	*   All rights reserved
	*
	* Licensed under the MIT license.
	*
	*   http://www.opensource.org/licenses/mit-license.php
	*
	* THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
	* IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
	* FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
	* AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
	* LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
	* OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
	* THE SOFTWARE.
	*****************************************************************************/
	var dijkstra = {
		single_source_shortest_paths: function(graph, s, d) {
			var predecessors = {};
			var costs = {};
			costs[s] = 0;
			var open = dijkstra.PriorityQueue.make();
			open.push(s, 0);
			var closest, u, v, cost_of_s_to_u, adjacent_nodes, cost_of_e, cost_of_s_to_u_plus_cost_of_e, cost_of_s_to_v, first_visit;
			while (!open.empty()) {
				closest = open.pop();
				u = closest.value;
				cost_of_s_to_u = closest.cost;
				adjacent_nodes = graph[u] || {};
				for (v in adjacent_nodes) if (adjacent_nodes.hasOwnProperty(v)) {
					cost_of_e = adjacent_nodes[v];
					cost_of_s_to_u_plus_cost_of_e = cost_of_s_to_u + cost_of_e;
					cost_of_s_to_v = costs[v];
					first_visit = typeof costs[v] === "undefined";
					if (first_visit || cost_of_s_to_v > cost_of_s_to_u_plus_cost_of_e) {
						costs[v] = cost_of_s_to_u_plus_cost_of_e;
						open.push(v, cost_of_s_to_u_plus_cost_of_e);
						predecessors[v] = u;
					}
				}
			}
			if (typeof d !== "undefined" && typeof costs[d] === "undefined") {
				var msg = [
					"Could not find a path from ",
					s,
					" to ",
					d,
					"."
				].join("");
				throw new Error(msg);
			}
			return predecessors;
		},
		extract_shortest_path_from_predecessor_list: function(predecessors, d) {
			var nodes = [];
			var u = d;
			while (u) {
				nodes.push(u);
				predecessors[u];
				u = predecessors[u];
			}
			nodes.reverse();
			return nodes;
		},
		find_path: function(graph, s, d) {
			var predecessors = dijkstra.single_source_shortest_paths(graph, s, d);
			return dijkstra.extract_shortest_path_from_predecessor_list(predecessors, d);
		},
		/**
		* A very naive priority queue implementation.
		*/
		PriorityQueue: {
			make: function(opts) {
				var T = dijkstra.PriorityQueue, t = {}, key;
				opts = opts || {};
				for (key in T) if (T.hasOwnProperty(key)) t[key] = T[key];
				t.queue = [];
				t.sorter = opts.sorter || T.default_sorter;
				return t;
			},
			default_sorter: function(a, b) {
				return a.cost - b.cost;
			},
			/**
			* Add a new item to the queue and ensure the highest priority element
			* is at the front of the queue.
			*/
			push: function(value, cost) {
				var item = {
					value,
					cost
				};
				this.queue.push(item);
				this.queue.sort(this.sorter);
			},
			/**
			* Return the highest priority element in the queue.
			*/
			pop: function() {
				return this.queue.shift();
			},
			empty: function() {
				return this.queue.length === 0;
			}
		}
	};
	if (typeof module !== "undefined") module.exports = dijkstra;
}));
// node_modules/qrcode/lib/core/segments.js
var require_segments = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Mode = require_mode();
	var NumericData = require_numeric_data();
	var AlphanumericData = require_alphanumeric_data();
	var ByteData = require_byte_data();
	var KanjiData = require_kanji_data();
	var Regex = require_regex();
	var Utils = require_utils$1();
	var dijkstra = require_dijkstra();
	/**
	* Returns UTF8 byte length
	*
	* @param  {String} str Input string
	* @return {Number}     Number of byte
	*/
	function getStringByteLength(str) {
		return unescape(encodeURIComponent(str)).length;
	}
	/**
	* Get a list of segments of the specified mode
	* from a string
	*
	* @param  {Mode}   mode Segment mode
	* @param  {String} str  String to process
	* @return {Array}       Array of object with segments data
	*/
	function getSegments(regex, mode, str) {
		const segments = [];
		let result;
		while ((result = regex.exec(str)) !== null) segments.push({
			data: result[0],
			index: result.index,
			mode,
			length: result[0].length
		});
		return segments;
	}
	/**
	* Extracts a series of segments with the appropriate
	* modes from a string
	*
	* @param  {String} dataStr Input string
	* @return {Array}          Array of object with segments data
	*/
	function getSegmentsFromString(dataStr) {
		const numSegs = getSegments(Regex.NUMERIC, Mode.NUMERIC, dataStr);
		const alphaNumSegs = getSegments(Regex.ALPHANUMERIC, Mode.ALPHANUMERIC, dataStr);
		let byteSegs;
		let kanjiSegs;
		if (Utils.isKanjiModeEnabled()) {
			byteSegs = getSegments(Regex.BYTE, Mode.BYTE, dataStr);
			kanjiSegs = getSegments(Regex.KANJI, Mode.KANJI, dataStr);
		} else {
			byteSegs = getSegments(Regex.BYTE_KANJI, Mode.BYTE, dataStr);
			kanjiSegs = [];
		}
		return numSegs.concat(alphaNumSegs, byteSegs, kanjiSegs).sort(function(s1, s2) {
			return s1.index - s2.index;
		}).map(function(obj) {
			return {
				data: obj.data,
				mode: obj.mode,
				length: obj.length
			};
		});
	}
	/**
	* Returns how many bits are needed to encode a string of
	* specified length with the specified mode
	*
	* @param  {Number} length String length
	* @param  {Mode} mode     Segment mode
	* @return {Number}        Bit length
	*/
	function getSegmentBitsLength(length, mode) {
		switch (mode) {
			case Mode.NUMERIC: return NumericData.getBitsLength(length);
			case Mode.ALPHANUMERIC: return AlphanumericData.getBitsLength(length);
			case Mode.KANJI: return KanjiData.getBitsLength(length);
			case Mode.BYTE: return ByteData.getBitsLength(length);
		}
	}
	/**
	* Merges adjacent segments which have the same mode
	*
	* @param  {Array} segs Array of object with segments data
	* @return {Array}      Array of object with segments data
	*/
	function mergeSegments(segs) {
		return segs.reduce(function(acc, curr) {
			const prevSeg = acc.length - 1 >= 0 ? acc[acc.length - 1] : null;
			if (prevSeg && prevSeg.mode === curr.mode) {
				acc[acc.length - 1].data += curr.data;
				return acc;
			}
			acc.push(curr);
			return acc;
		}, []);
	}
	/**
	* Generates a list of all possible nodes combination which
	* will be used to build a segments graph.
	*
	* Nodes are divided by groups. Each group will contain a list of all the modes
	* in which is possible to encode the given text.
	*
	* For example the text '12345' can be encoded as Numeric, Alphanumeric or Byte.
	* The group for '12345' will contain then 3 objects, one for each
	* possible encoding mode.
	*
	* Each node represents a possible segment.
	*
	* @param  {Array} segs Array of object with segments data
	* @return {Array}      Array of object with segments data
	*/
	function buildNodes(segs) {
		const nodes = [];
		for (let i = 0; i < segs.length; i++) {
			const seg = segs[i];
			switch (seg.mode) {
				case Mode.NUMERIC:
					nodes.push([
						seg,
						{
							data: seg.data,
							mode: Mode.ALPHANUMERIC,
							length: seg.length
						},
						{
							data: seg.data,
							mode: Mode.BYTE,
							length: seg.length
						}
					]);
					break;
				case Mode.ALPHANUMERIC:
					nodes.push([seg, {
						data: seg.data,
						mode: Mode.BYTE,
						length: seg.length
					}]);
					break;
				case Mode.KANJI:
					nodes.push([seg, {
						data: seg.data,
						mode: Mode.BYTE,
						length: getStringByteLength(seg.data)
					}]);
					break;
				case Mode.BYTE: nodes.push([{
					data: seg.data,
					mode: Mode.BYTE,
					length: getStringByteLength(seg.data)
				}]);
			}
		}
		return nodes;
	}
	/**
	* Builds a graph from a list of nodes.
	* All segments in each node group will be connected with all the segments of
	* the next group and so on.
	*
	* At each connection will be assigned a weight depending on the
	* segment's byte length.
	*
	* @param  {Array} nodes    Array of object with segments data
	* @param  {Number} version QR Code version
	* @return {Object}         Graph of all possible segments
	*/
	function buildGraph(nodes, version) {
		const table = {};
		const graph = { start: {} };
		let prevNodeIds = ["start"];
		for (let i = 0; i < nodes.length; i++) {
			const nodeGroup = nodes[i];
			const currentNodeIds = [];
			for (let j = 0; j < nodeGroup.length; j++) {
				const node = nodeGroup[j];
				const key = "" + i + j;
				currentNodeIds.push(key);
				table[key] = {
					node,
					lastCount: 0
				};
				graph[key] = {};
				for (let n = 0; n < prevNodeIds.length; n++) {
					const prevNodeId = prevNodeIds[n];
					if (table[prevNodeId] && table[prevNodeId].node.mode === node.mode) {
						graph[prevNodeId][key] = getSegmentBitsLength(table[prevNodeId].lastCount + node.length, node.mode) - getSegmentBitsLength(table[prevNodeId].lastCount, node.mode);
						table[prevNodeId].lastCount += node.length;
					} else {
						if (table[prevNodeId]) table[prevNodeId].lastCount = node.length;
						graph[prevNodeId][key] = getSegmentBitsLength(node.length, node.mode) + 4 + Mode.getCharCountIndicator(node.mode, version);
					}
				}
			}
			prevNodeIds = currentNodeIds;
		}
		for (let n = 0; n < prevNodeIds.length; n++) graph[prevNodeIds[n]].end = 0;
		return {
			map: graph,
			table
		};
	}
	/**
	* Builds a segment from a specified data and mode.
	* If a mode is not specified, the more suitable will be used.
	*
	* @param  {String} data             Input data
	* @param  {Mode | String} modesHint Data mode
	* @return {Segment}                 Segment
	*/
	function buildSingleSegment(data, modesHint) {
		let mode;
		const bestMode = Mode.getBestModeForData(data);
		mode = Mode.from(modesHint, bestMode);
		if (mode !== Mode.BYTE && mode.bit < bestMode.bit) throw new Error("\"" + data + "\" cannot be encoded with mode " + Mode.toString(mode) + ".\n Suggested mode is: " + Mode.toString(bestMode));
		if (mode === Mode.KANJI && !Utils.isKanjiModeEnabled()) mode = Mode.BYTE;
		switch (mode) {
			case Mode.NUMERIC: return new NumericData(data);
			case Mode.ALPHANUMERIC: return new AlphanumericData(data);
			case Mode.KANJI: return new KanjiData(data);
			case Mode.BYTE: return new ByteData(data);
		}
	}
	/**
	* Builds a list of segments from an array.
	* Array can contain Strings or Objects with segment's info.
	*
	* For each item which is a string, will be generated a segment with the given
	* string and the more appropriate encoding mode.
	*
	* For each item which is an object, will be generated a segment with the given
	* data and mode.
	* Objects must contain at least the property "data".
	* If property "mode" is not present, the more suitable mode will be used.
	*
	* @param  {Array} array Array of objects with segments data
	* @return {Array}       Array of Segments
	*/
	exports.fromArray = function fromArray(array) {
		return array.reduce(function(acc, seg) {
			if (typeof seg === "string") acc.push(buildSingleSegment(seg, null));
			else if (seg.data) acc.push(buildSingleSegment(seg.data, seg.mode));
			return acc;
		}, []);
	};
	/**
	* Builds an optimized sequence of segments from a string,
	* which will produce the shortest possible bitstream.
	*
	* @param  {String} data    Input string
	* @param  {Number} version QR Code version
	* @return {Array}          Array of segments
	*/
	exports.fromString = function fromString(data, version) {
		const graph = buildGraph(buildNodes(getSegmentsFromString(data, Utils.isKanjiModeEnabled())), version);
		const path = dijkstra.find_path(graph.map, "start", "end");
		const optimizedSegs = [];
		for (let i = 1; i < path.length - 1; i++) optimizedSegs.push(graph.table[path[i]].node);
		return exports.fromArray(mergeSegments(optimizedSegs));
	};
	/**
	* Splits a string in various segments with the modes which
	* best represent their content.
	* The produced segments are far from being optimized.
	* The output of this function is only used to estimate a QR Code version
	* which may contain the data.
	*
	* @param  {string} data Input string
	* @return {Array}       Array of segments
	*/
	exports.rawSplit = function rawSplit(data) {
		return exports.fromArray(getSegmentsFromString(data, Utils.isKanjiModeEnabled()));
	};
}));
// node_modules/qrcode/lib/core/qrcode.js
var require_qrcode = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Utils = require_utils$1();
	var ECLevel = require_error_correction_level();
	var BitBuffer = require_bit_buffer();
	var BitMatrix = require_bit_matrix();
	var AlignmentPattern = require_alignment_pattern();
	var FinderPattern = require_finder_pattern();
	var MaskPattern = require_mask_pattern();
	var ECCode = require_error_correction_code();
	var ReedSolomonEncoder = require_reed_solomon_encoder();
	var Version = require_version();
	var FormatInfo = require_format_info();
	var Mode = require_mode();
	var Segments = require_segments();
	/**
	* QRCode for JavaScript
	*
	* modified by Ryan Day for nodejs support
	* Copyright (c) 2011 Ryan Day
	*
	* Licensed under the MIT license:
	*   http://www.opensource.org/licenses/mit-license.php
	*
	//---------------------------------------------------------------------
	// QRCode for JavaScript
	//
	// Copyright (c) 2009 Kazuhiko Arase
	//
	// URL: http://www.d-project.com/
	//
	// Licensed under the MIT license:
	//   http://www.opensource.org/licenses/mit-license.php
	//
	// The word "QR Code" is registered trademark of
	// DENSO WAVE INCORPORATED
	//   http://www.denso-wave.com/qrcode/faqpatent-e.html
	//
	//---------------------------------------------------------------------
	*/
	/**
	* Add finder patterns bits to matrix
	*
	* @param  {BitMatrix} matrix  Modules matrix
	* @param  {Number}    version QR Code version
	*/
	function setupFinderPattern(matrix, version) {
		const size = matrix.size;
		const pos = FinderPattern.getPositions(version);
		for (let i = 0; i < pos.length; i++) {
			const row = pos[i][0];
			const col = pos[i][1];
			for (let r = -1; r <= 7; r++) {
				if (row + r <= -1 || size <= row + r) continue;
				for (let c = -1; c <= 7; c++) {
					if (col + c <= -1 || size <= col + c) continue;
					if (r >= 0 && r <= 6 && (c === 0 || c === 6) || c >= 0 && c <= 6 && (r === 0 || r === 6) || r >= 2 && r <= 4 && c >= 2 && c <= 4) matrix.set(row + r, col + c, true, true);
					else matrix.set(row + r, col + c, false, true);
				}
			}
		}
	}
	/**
	* Add timing pattern bits to matrix
	*
	* Note: this function must be called before {@link setupAlignmentPattern}
	*
	* @param  {BitMatrix} matrix Modules matrix
	*/
	function setupTimingPattern(matrix) {
		const size = matrix.size;
		for (let r = 8; r < size - 8; r++) {
			const value = r % 2 === 0;
			matrix.set(r, 6, value, true);
			matrix.set(6, r, value, true);
		}
	}
	/**
	* Add alignment patterns bits to matrix
	*
	* Note: this function must be called after {@link setupTimingPattern}
	*
	* @param  {BitMatrix} matrix  Modules matrix
	* @param  {Number}    version QR Code version
	*/
	function setupAlignmentPattern(matrix, version) {
		const pos = AlignmentPattern.getPositions(version);
		for (let i = 0; i < pos.length; i++) {
			const row = pos[i][0];
			const col = pos[i][1];
			for (let r = -2; r <= 2; r++) for (let c = -2; c <= 2; c++) if (r === -2 || r === 2 || c === -2 || c === 2 || r === 0 && c === 0) matrix.set(row + r, col + c, true, true);
			else matrix.set(row + r, col + c, false, true);
		}
	}
	/**
	* Add version info bits to matrix
	*
	* @param  {BitMatrix} matrix  Modules matrix
	* @param  {Number}    version QR Code version
	*/
	function setupVersionInfo(matrix, version) {
		const size = matrix.size;
		const bits = Version.getEncodedBits(version);
		let row, col, mod;
		for (let i = 0; i < 18; i++) {
			row = Math.floor(i / 3);
			col = i % 3 + size - 8 - 3;
			mod = (bits >> i & 1) === 1;
			matrix.set(row, col, mod, true);
			matrix.set(col, row, mod, true);
		}
	}
	/**
	* Add format info bits to matrix
	*
	* @param  {BitMatrix} matrix               Modules matrix
	* @param  {ErrorCorrectionLevel}    errorCorrectionLevel Error correction level
	* @param  {Number}    maskPattern          Mask pattern reference value
	*/
	function setupFormatInfo(matrix, errorCorrectionLevel, maskPattern) {
		const size = matrix.size;
		const bits = FormatInfo.getEncodedBits(errorCorrectionLevel, maskPattern);
		let i, mod;
		for (i = 0; i < 15; i++) {
			mod = (bits >> i & 1) === 1;
			if (i < 6) matrix.set(i, 8, mod, true);
			else if (i < 8) matrix.set(i + 1, 8, mod, true);
			else matrix.set(size - 15 + i, 8, mod, true);
			if (i < 8) matrix.set(8, size - i - 1, mod, true);
			else if (i < 9) matrix.set(8, 15 - i - 1 + 1, mod, true);
			else matrix.set(8, 15 - i - 1, mod, true);
		}
		matrix.set(size - 8, 8, 1, true);
	}
	/**
	* Add encoded data bits to matrix
	*
	* @param  {BitMatrix}  matrix Modules matrix
	* @param  {Uint8Array} data   Data codewords
	*/
	function setupData(matrix, data) {
		const size = matrix.size;
		let inc = -1;
		let row = size - 1;
		let bitIndex = 7;
		let byteIndex = 0;
		for (let col = size - 1; col > 0; col -= 2) {
			if (col === 6) col--;
			while (true) {
				for (let c = 0; c < 2; c++) if (!matrix.isReserved(row, col - c)) {
					let dark = false;
					if (byteIndex < data.length) dark = (data[byteIndex] >>> bitIndex & 1) === 1;
					matrix.set(row, col - c, dark);
					bitIndex--;
					if (bitIndex === -1) {
						byteIndex++;
						bitIndex = 7;
					}
				}
				row += inc;
				if (row < 0 || size <= row) {
					row -= inc;
					inc = -inc;
					break;
				}
			}
		}
	}
	/**
	* Create encoded codewords from data input
	*
	* @param  {Number}   version              QR Code version
	* @param  {ErrorCorrectionLevel}   errorCorrectionLevel Error correction level
	* @param  {ByteData} data                 Data input
	* @return {Uint8Array}                    Buffer containing encoded codewords
	*/
	function createData(version, errorCorrectionLevel, segments) {
		const buffer = new BitBuffer();
		segments.forEach(function(data) {
			buffer.put(data.mode.bit, 4);
			buffer.put(data.getLength(), Mode.getCharCountIndicator(data.mode, version));
			data.write(buffer);
		});
		const dataTotalCodewordsBits = (Utils.getSymbolTotalCodewords(version) - ECCode.getTotalCodewordsCount(version, errorCorrectionLevel)) * 8;
		if (buffer.getLengthInBits() + 4 <= dataTotalCodewordsBits) buffer.put(0, 4);
		while (buffer.getLengthInBits() % 8 !== 0) buffer.putBit(0);
		const remainingByte = (dataTotalCodewordsBits - buffer.getLengthInBits()) / 8;
		for (let i = 0; i < remainingByte; i++) buffer.put(i % 2 ? 17 : 236, 8);
		return createCodewords(buffer, version, errorCorrectionLevel);
	}
	/**
	* Encode input data with Reed-Solomon and return codewords with
	* relative error correction bits
	*
	* @param  {BitBuffer} bitBuffer            Data to encode
	* @param  {Number}    version              QR Code version
	* @param  {ErrorCorrectionLevel} errorCorrectionLevel Error correction level
	* @return {Uint8Array}                     Buffer containing encoded codewords
	*/
	function createCodewords(bitBuffer, version, errorCorrectionLevel) {
		const totalCodewords = Utils.getSymbolTotalCodewords(version);
		const dataTotalCodewords = totalCodewords - ECCode.getTotalCodewordsCount(version, errorCorrectionLevel);
		const ecTotalBlocks = ECCode.getBlocksCount(version, errorCorrectionLevel);
		const blocksInGroup1 = ecTotalBlocks - totalCodewords % ecTotalBlocks;
		const totalCodewordsInGroup1 = Math.floor(totalCodewords / ecTotalBlocks);
		const dataCodewordsInGroup1 = Math.floor(dataTotalCodewords / ecTotalBlocks);
		const dataCodewordsInGroup2 = dataCodewordsInGroup1 + 1;
		const ecCount = totalCodewordsInGroup1 - dataCodewordsInGroup1;
		const rs = new ReedSolomonEncoder(ecCount);
		let offset = 0;
		const dcData = new Array(ecTotalBlocks);
		const ecData = new Array(ecTotalBlocks);
		let maxDataSize = 0;
		const buffer = new Uint8Array(bitBuffer.buffer);
		for (let b = 0; b < ecTotalBlocks; b++) {
			const dataSize = b < blocksInGroup1 ? dataCodewordsInGroup1 : dataCodewordsInGroup2;
			dcData[b] = buffer.slice(offset, offset + dataSize);
			ecData[b] = rs.encode(dcData[b]);
			offset += dataSize;
			maxDataSize = Math.max(maxDataSize, dataSize);
		}
		const data = new Uint8Array(totalCodewords);
		let index = 0;
		let i, r;
		for (i = 0; i < maxDataSize; i++) for (r = 0; r < ecTotalBlocks; r++) if (i < dcData[r].length) data[index++] = dcData[r][i];
		for (i = 0; i < ecCount; i++) for (r = 0; r < ecTotalBlocks; r++) data[index++] = ecData[r][i];
		return data;
	}
	/**
	* Build QR Code symbol
	*
	* @param  {String} data                 Input string
	* @param  {Number} version              QR Code version
	* @param  {ErrorCorretionLevel} errorCorrectionLevel Error level
	* @param  {MaskPattern} maskPattern     Mask pattern
	* @return {Object}                      Object containing symbol data
	*/
	function createSymbol(data, version, errorCorrectionLevel, maskPattern) {
		let segments;
		if (Array.isArray(data)) segments = Segments.fromArray(data);
		else if (typeof data === "string") {
			let estimatedVersion = version;
			if (!estimatedVersion) {
				const rawSegments = Segments.rawSplit(data);
				estimatedVersion = Version.getBestVersionForData(rawSegments, errorCorrectionLevel);
			}
			segments = Segments.fromString(data, estimatedVersion || 40);
		} else throw new Error("Invalid data");
		const bestVersion = Version.getBestVersionForData(segments, errorCorrectionLevel);
		if (!bestVersion) throw new Error("The amount of data is too big to be stored in a QR Code");
		if (!version) version = bestVersion;
		else if (version < bestVersion) throw new Error("\nThe chosen QR Code version cannot contain this amount of data.\nMinimum version required to store current data is: " + bestVersion + ".\n");
		const dataBits = createData(version, errorCorrectionLevel, segments);
		const modules = new BitMatrix(Utils.getSymbolSize(version));
		setupFinderPattern(modules, version);
		setupTimingPattern(modules);
		setupAlignmentPattern(modules, version);
		setupFormatInfo(modules, errorCorrectionLevel, 0);
		if (version >= 7) setupVersionInfo(modules, version);
		setupData(modules, dataBits);
		if (isNaN(maskPattern)) maskPattern = MaskPattern.getBestMask(modules, setupFormatInfo.bind(null, modules, errorCorrectionLevel));
		MaskPattern.applyMask(maskPattern, modules);
		setupFormatInfo(modules, errorCorrectionLevel, maskPattern);
		return {
			modules,
			version,
			errorCorrectionLevel,
			maskPattern,
			segments
		};
	}
	/**
	* QR Code
	*
	* @param {String | Array} data                 Input data
	* @param {Object} options                      Optional configurations
	* @param {Number} options.version              QR Code version
	* @param {String} options.errorCorrectionLevel Error correction level
	* @param {Function} options.toSJISFunc         Helper func to convert utf8 to sjis
	*/
	exports.create = function create(data, options) {
		if (typeof data === "undefined" || data === "") throw new Error("No input text");
		let errorCorrectionLevel = ECLevel.M;
		let version;
		let mask;
		if (typeof options !== "undefined") {
			errorCorrectionLevel = ECLevel.from(options.errorCorrectionLevel, ECLevel.M);
			version = Version.from(options.version);
			mask = MaskPattern.from(options.maskPattern);
			if (options.toSJISFunc) Utils.setToSJISFunction(options.toSJISFunc);
		}
		return createSymbol(data, version, errorCorrectionLevel, mask);
	};
}));
// node_modules/qrcode/lib/renderer/utils.js
var require_utils = /* @__PURE__ */ __commonJSMin(((exports) => {
	function hex2rgba(hex) {
		if (typeof hex === "number") hex = hex.toString();
		if (typeof hex !== "string") throw new Error("Color should be defined as hex string");
		let hexCode = hex.slice().replace("#", "").split("");
		if (hexCode.length < 3 || hexCode.length === 5 || hexCode.length > 8) throw new Error("Invalid hex color: " + hex);
		if (hexCode.length === 3 || hexCode.length === 4) hexCode = Array.prototype.concat.apply([], hexCode.map(function(c) {
			return [c, c];
		}));
		if (hexCode.length === 6) hexCode.push("F", "F");
		const hexValue = parseInt(hexCode.join(""), 16);
		return {
			r: hexValue >> 24 & 255,
			g: hexValue >> 16 & 255,
			b: hexValue >> 8 & 255,
			a: hexValue & 255,
			hex: "#" + hexCode.slice(0, 6).join("")
		};
	}
	exports.getOptions = function getOptions(options) {
		if (!options) options = {};
		if (!options.color) options.color = {};
		const margin = typeof options.margin === "undefined" || options.margin === null || options.margin < 0 ? 4 : options.margin;
		const width = options.width && options.width >= 21 ? options.width : void 0;
		const scale = options.scale || 4;
		return {
			width,
			scale: width ? 4 : scale,
			margin,
			color: {
				dark: hex2rgba(options.color.dark || "#000000ff"),
				light: hex2rgba(options.color.light || "#ffffffff")
			},
			type: options.type,
			rendererOpts: options.rendererOpts || {}
		};
	};
	exports.getScale = function getScale(qrSize, opts) {
		return opts.width && opts.width >= qrSize + opts.margin * 2 ? opts.width / (qrSize + opts.margin * 2) : opts.scale;
	};
	exports.getImageWidth = function getImageWidth(qrSize, opts) {
		const scale = exports.getScale(qrSize, opts);
		return Math.floor((qrSize + opts.margin * 2) * scale);
	};
	exports.qrToImageData = function qrToImageData(imgData, qr, opts) {
		const size = qr.modules.size;
		const data = qr.modules.data;
		const scale = exports.getScale(size, opts);
		const symbolSize = Math.floor((size + opts.margin * 2) * scale);
		const scaledMargin = opts.margin * scale;
		const palette = [opts.color.light, opts.color.dark];
		for (let i = 0; i < symbolSize; i++) for (let j = 0; j < symbolSize; j++) {
			let posDst = (i * symbolSize + j) * 4;
			let pxColor = opts.color.light;
			if (i >= scaledMargin && j >= scaledMargin && i < symbolSize - scaledMargin && j < symbolSize - scaledMargin) {
				const iSrc = Math.floor((i - scaledMargin) / scale);
				const jSrc = Math.floor((j - scaledMargin) / scale);
				pxColor = palette[data[iSrc * size + jSrc] ? 1 : 0];
			}
			imgData[posDst++] = pxColor.r;
			imgData[posDst++] = pxColor.g;
			imgData[posDst++] = pxColor.b;
			imgData[posDst] = pxColor.a;
		}
	};
}));
// node_modules/qrcode/lib/renderer/canvas.js
var require_canvas = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Utils = require_utils();
	function clearCanvas(ctx, canvas, size) {
		ctx.clearRect(0, 0, canvas.width, canvas.height);
		if (!canvas.style) canvas.style = {};
		canvas.height = size;
		canvas.width = size;
		canvas.style.height = size + "px";
		canvas.style.width = size + "px";
	}
	function getCanvasElement() {
		try {
			return document.createElement("canvas");
		} catch (e) {
			throw new Error("You need to specify a canvas element");
		}
	}
	exports.render = function render(qrData, canvas, options) {
		let opts = options;
		let canvasEl = canvas;
		if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
			opts = canvas;
			canvas = void 0;
		}
		if (!canvas) canvasEl = getCanvasElement();
		opts = Utils.getOptions(opts);
		const size = Utils.getImageWidth(qrData.modules.size, opts);
		const ctx = canvasEl.getContext("2d");
		const image = ctx.createImageData(size, size);
		Utils.qrToImageData(image.data, qrData, opts);
		clearCanvas(ctx, canvasEl, size);
		ctx.putImageData(image, 0, 0);
		return canvasEl;
	};
	exports.renderToDataURL = function renderToDataURL(qrData, canvas, options) {
		let opts = options;
		if (typeof opts === "undefined" && (!canvas || !canvas.getContext)) {
			opts = canvas;
			canvas = void 0;
		}
		if (!opts) opts = {};
		const canvasEl = exports.render(qrData, canvas, opts);
		const type = opts.type || "image/png";
		const rendererOpts = opts.rendererOpts || {};
		return canvasEl.toDataURL(type, rendererOpts.quality);
	};
}));
// node_modules/qrcode/lib/renderer/svg-tag.js
var require_svg_tag = /* @__PURE__ */ __commonJSMin(((exports) => {
	var Utils = require_utils();
	function getColorAttrib(color, attrib) {
		const alpha = color.a / 255;
		const str = attrib + "=\"" + color.hex + "\"";
		return alpha < 1 ? str + " " + attrib + "-opacity=\"" + alpha.toFixed(2).slice(1) + "\"" : str;
	}
	function svgCmd(cmd, x, y) {
		let str = cmd + x;
		if (typeof y !== "undefined") str += " " + y;
		return str;
	}
	function qrToPath(data, size, margin) {
		let path = "";
		let moveBy = 0;
		let newRow = false;
		let lineLength = 0;
		for (let i = 0; i < data.length; i++) {
			const col = Math.floor(i % size);
			const row = Math.floor(i / size);
			if (!col && !newRow) newRow = true;
			if (data[i]) {
				lineLength++;
				if (!(i > 0 && col > 0 && data[i - 1])) {
					path += newRow ? svgCmd("M", col + margin, .5 + row + margin) : svgCmd("m", moveBy, 0);
					moveBy = 0;
					newRow = false;
				}
				if (!(col + 1 < size && data[i + 1])) {
					path += svgCmd("h", lineLength);
					lineLength = 0;
				}
			} else moveBy++;
		}
		return path;
	}
	exports.render = function render(qrData, options, cb) {
		const opts = Utils.getOptions(options);
		const size = qrData.modules.size;
		const data = qrData.modules.data;
		const qrcodesize = size + opts.margin * 2;
		const bg = !opts.color.light.a ? "" : "<path " + getColorAttrib(opts.color.light, "fill") + " d=\"M0 0h" + qrcodesize + "v" + qrcodesize + "H0z\"/>";
		const path = "<path " + getColorAttrib(opts.color.dark, "stroke") + " d=\"" + qrToPath(data, size, opts.margin) + "\"/>";
		const viewBox = "viewBox=\"0 0 " + qrcodesize + " " + qrcodesize + "\"";
		const svgTag = "<svg xmlns=\"http://www.w3.org/2000/svg\" " + (!opts.width ? "" : "width=\"" + opts.width + "\" height=\"" + opts.width + "\" ") + viewBox + " shape-rendering=\"crispEdges\">" + bg + path + "</svg>\n";
		if (typeof cb === "function") cb(null, svgTag);
		return svgTag;
	};
}));
// src/components/ETicketCard.tsx
var import_browser = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports) => {
	var canPromise = require_can_promise();
	var QRCode = require_qrcode();
	var CanvasRenderer = require_canvas();
	var SvgRenderer = require_svg_tag();
	function renderCanvas(renderFunc, canvas, text, opts, cb) {
		const args = [].slice.call(arguments, 1);
		const argsNum = args.length;
		const isLastArgCb = typeof args[argsNum - 1] === "function";
		if (!isLastArgCb && !canPromise()) throw new Error("Callback required as last argument");
		if (isLastArgCb) {
			if (argsNum < 2) throw new Error("Too few arguments provided");
			if (argsNum === 2) {
				cb = text;
				text = canvas;
				canvas = opts = void 0;
			} else if (argsNum === 3) {
				if (canvas.getContext && typeof cb === "undefined") {
					cb = opts;
					opts = void 0;
				} else {
					cb = opts;
					opts = text;
					text = canvas;
					canvas = void 0;
				}
			}
		} else {
			if (argsNum < 1) throw new Error("Too few arguments provided");
			if (argsNum === 1) {
				text = canvas;
				canvas = opts = void 0;
			} else if (argsNum === 2 && !canvas.getContext) {
				opts = text;
				text = canvas;
				canvas = void 0;
			}
			return new Promise(function(resolve, reject) {
				try {
					resolve(renderFunc(QRCode.create(text, opts), canvas, opts));
				} catch (e) {
					reject(e);
				}
			});
		}
		try {
			const data = QRCode.create(text, opts);
			cb(null, renderFunc(data, canvas, opts));
		} catch (e) {
			cb(e);
		}
	}
	exports.create = QRCode.create;
	exports.toCanvas = renderCanvas.bind(null, CanvasRenderer.render);
	exports.toDataURL = renderCanvas.bind(null, CanvasRenderer.renderToDataURL);
	exports.toString = renderCanvas.bind(null, function(data, _, opts) {
		return SvgRenderer.render(data, opts);
	});
})))(), 1);
function normalizeWaDigits(raw) {
	const digits = String(raw || "").replace(/\D/g, "");
	if (!digits) return "";
	if (digits.startsWith("0")) return `62${digits.slice(1)}`;
	if (digits.startsWith("8")) return `62${digits}`;
	return digits;
}
function drawRoundedRect(ctx, x, y, w, h, r) {
	ctx.beginPath();
	ctx.moveTo(x + r, y);
	ctx.lineTo(x + w - r, y);
	ctx.quadraticCurveTo(x + w, y, x + w, y + r);
	ctx.lineTo(x + w, y + h - r);
	ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
	ctx.lineTo(x + r, y + h);
	ctx.quadraticCurveTo(x, y + h, x, y + h - r);
	ctx.lineTo(x, y + r);
	ctx.quadraticCurveTo(x, y, x + r, y);
	ctx.closePath();
}
function drawFallbackLogo(ctx, x, y, w, h) {
	ctx.fillStyle = "#047857";
	ctx.beginPath();
	ctx.moveTo(x + w * .12, y + h * .84);
	ctx.lineTo(x + w * .36, y + h * .24);
	ctx.lineTo(x + w * .56, y + h * .62);
	ctx.lineTo(x + w * .7, y + h * .38);
	ctx.lineTo(x + w * .88, y + h * .84);
	ctx.closePath();
	ctx.fill();
	ctx.fillStyle = "#f59e0b";
	ctx.beginPath();
	ctx.arc(x + w * .72, y + h * .22, w * .11, 0, Math.PI * 2);
	ctx.fill();
}
function ETicketCard({ ticket, logoDataUrl, onRegisterAnother, onNotify }) {
	const qrCanvasRef = import_react.useRef(null);
	const [qrFailed, setQrFailed] = import_react.useState(false);
	const [waStatus, setWaStatus] = import_react.useState(ticket.waNotification);
	const [resendingWa, setResendingWa] = import_react.useState(false);
	const bibValue = String(ticket.bib || "-");
	import_react.useEffect(() => {
		setWaStatus(ticket.waNotification);
	}, [ticket.bib, ticket.waNotification]);
	import_react.useEffect(() => {
		const canvas = qrCanvasRef.current;
		if (!canvas || !bibValue || bibValue === "-") return;
		import_browser.default.toCanvas(canvas, bibValue, {
			width: 190,
			margin: 1,
			color: {
				dark: "#022c22",
				light: "#ffffff"
			},
			errorCorrectionLevel: "H"
		}, (err) => {
			setQrFailed(Boolean(err));
		});
	}, [bibValue]);
	const qrUrl = waStatus?.qrUrl || `https://api.qrserver.com/v1/create-qr-code/?size=420x420&margin=12&data=${encodeURIComponent(bibValue)}`;
	const waDigits = normalizeWaDigits(waStatus?.phone || ticket.wa);
	const waShareMessage = [
		"*E-TICKET FUN RUN RAMADHAN 2027*",
		EVENT_CONFIG.theme,
		"",
		`Nomor BIB: *${bibValue}*`,
		`Nama Peserta: *${String(ticket.nama || "-").toUpperCase()}*`,
		`NIP Karyawan: ${ticket.nip || "-"}`,
		"",
		"QR Code Check-In:",
		qrUrl,
		"",
		"Tunjukkan QR Code & Nomor BIB ini kepada panitia saat pengambilan Race Pack."
	].join("\n");
	const waShareUrl = waDigits ? `https://wa.me/${waDigits}?text=${encodeURIComponent(waShareMessage)}` : `https://wa.me/?text=${encodeURIComponent(waShareMessage)}`;
	const handleResendWa = async () => {
		if (bibValue === "-" || resendingWa) return;
		setResendingWa(true);
		try {
			const res = await resendWhatsAppNotification(bibValue);
			if (res.waNotification) setWaStatus(res.waNotification);
			if (res.success && res.waNotification?.sent) onNotify?.(res.waNotification.message || `Notifikasi WhatsApp berhasil dikirim ulang ke +${res.waNotification.phone || waDigits}.`, "success");
			else onNotify?.(res.waNotification?.message || res.message || "Gagal mengirim ulang notifikasi WhatsApp.", "warning");
		} catch (err) {
			const msg = err instanceof Error ? err.message : "Gagal menghubungi server WhatsApp.";
			setWaStatus({
				sent: false,
				status: "error",
				phone: waDigits || void 0,
				qrUrl,
				message: msg
			});
			onNotify?.(msg, "error");
		} finally {
			setResendingWa(false);
		}
	};
	const handleDownloadPng = async () => {
		const canvas = document.createElement("canvas");
		canvas.width = 440;
		canvas.height = 590;
		const ctx = canvas.getContext("2d");
		if (!ctx) return;
		ctx.fillStyle = "#022c22";
		ctx.fillRect(0, 0, canvas.width, canvas.height);
		ctx.fillStyle = "#ffffff";
		drawRoundedRect(ctx, 185, 22, 70, 52, 12);
		ctx.fill();
		let logoDrawn = false;
		if (logoDataUrl) try {
			const img = await new Promise((resolve, reject) => {
				const el = new Image();
				el.onload = () => resolve(el);
				el.onerror = reject;
				el.src = logoDataUrl;
			});
			ctx.drawImage(img, 191, 26, 58, 44);
			logoDrawn = true;
		} catch {
			logoDrawn = false;
		}
		if (!logoDrawn) drawFallbackLogo(ctx, 191, 26, 58, 44);
		ctx.fillStyle = "#fbbf24";
		ctx.font = "bold 17px sans-serif";
		ctx.textAlign = "center";
		ctx.fillText("FUN RUN RAMADHAN 2027", 220, 98);
		ctx.fillStyle = "#a7f3d0";
		ctx.font = "10px sans-serif";
		ctx.fillText(EVENT_CONFIG.theme.toUpperCase(), 220, 116);
		ctx.fillStyle = "#ffffff";
		drawRoundedRect(ctx, 85, 134, 270, 270, 20);
		ctx.fill();
		const qrSource = qrCanvasRef.current;
		if (qrSource && !qrFailed) ctx.drawImage(qrSource, 125, 174, 190, 190);
		else {
			ctx.fillStyle = "#022c22";
			ctx.font = "bold 24px monospace";
			ctx.fillText(bibValue, 220, 275);
		}
		ctx.fillStyle = "#fbbf24";
		ctx.font = "bold 36px sans-serif";
		ctx.fillText(bibValue, 220, 452);
		ctx.fillStyle = "#ffffff";
		ctx.font = "bold 18px sans-serif";
		ctx.fillText(String(ticket.nama || "").toUpperCase(), 220, 486);
		ctx.fillStyle = "#6ee7b7";
		ctx.font = "bold 13px sans-serif";
		ctx.fillText(`NIP: ${ticket.nip || "-"}`, 220, 512);
		ctx.fillStyle = "#d1fae5";
		ctx.font = "14px sans-serif";
		ctx.fillText("FUN RUN RAMADHAN 2027", 220, 538);
		const link = document.createElement("a");
		const safeName = String(ticket.nama || "peserta").replace(/\s+/g, "_").replace(/[^a-zA-Z0-9_-]/g, "");
		link.download = `ETicket_${bibValue}_${safeName}.png`;
		link.href = canvas.toDataURL("image/png");
		link.click();
	};
	return /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
		className: "glass-gold rounded-3xl p-6 md:p-10 text-center max-w-xl mx-auto",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "inline-flex items-center gap-2 px-4 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold mb-4",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, {
					className: "w-3.5 h-3.5",
					"aria-hidden": "true"
				}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: ticket.duplicatePrevented ? "PESERTA SUDAH TERDAFTAR SEBELUMNYA" : "PENDAFTARAN BERHASIL TERDAFTAR" })]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("h3", {
				className: "text-2xl font-extrabold text-white",
				children: "E-Ticket & QR Code Registrasi"
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("p", {
				className: "text-xs text-emerald-100/80 mt-1",
				children: "Simpan atau unduh E-Ticket ini untuk dipindai panitia saat pengambilan Race Pack."
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "my-6 p-6 rounded-3xl bg-white text-slate-900 shadow-2xl inline-block w-full max-w-xs",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex items-center justify-center gap-2.5 pb-3 mb-4 border-b border-slate-200",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(CompanyLogo, {
							logoDataUrl,
							sizeClass: "w-10 h-10",
							variant: "ticket",
							alt: "Logo Perusahaan"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "text-left",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[10px] font-extrabold tracking-widest text-emerald-800 uppercase leading-none",
								children: "OFFICIAL E-TICKET"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs font-black text-slate-900 mt-0.5",
								children: "FUN RUN RAMADHAN 2027"
							})]
						})]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "flex justify-center",
						children: !qrFailed ? /* @__PURE__ */ import_jsx_runtime.jsx("canvas", {
							ref: qrCanvasRef,
							className: "w-[190px] h-[190px]"
						}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "p-4 rounded-2xl border-2 border-emerald-950 bg-white text-center w-48",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-[10px] font-extrabold tracking-widest text-emerald-800 uppercase mb-1",
									children: "QR CODE BIB"
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "px-2 py-3 rounded-xl bg-emerald-950 text-amber-300 font-mono font-black text-lg tracking-wider",
									children: bibValue
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("div", {
									className: "text-[10px] text-slate-500 mt-1.5",
									children: "Tunjukkan kode ini saat Check-In"
								})
							]
						})
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "mt-4 pt-3 border-t border-slate-200",
						children: [
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-[10px] font-bold uppercase tracking-widest text-emerald-700",
								children: "NOMOR BIB PESERTA"
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-3xl font-black text-slate-900 tracking-tight tabular-nums",
								children: bibValue
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-sm font-bold text-slate-800 mt-1",
								children: String(ticket.nama || "").toUpperCase()
							}),
							/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
								className: "text-[11px] font-semibold text-emerald-700 mt-0.5",
								children: ["NIP Karyawan: ", ticket.nip || "-"]
							}),
							/* @__PURE__ */ import_jsx_runtime.jsx("p", {
								className: "text-xs text-slate-500 mt-1",
								children: "Fun Run Ramadhan 2027"
							})
						]
					})
				]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: `mb-5 p-4 rounded-2xl border text-left text-xs leading-relaxed ${waStatus?.sent ? "bg-emerald-500/15 border-emerald-400/40 text-emerald-100" : "bg-amber-500/15 border-amber-400/40 text-amber-100"}`,
				children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "flex items-start gap-2.5",
					children: [waStatus?.sent ? /* @__PURE__ */ import_jsx_runtime.jsx(MessageCircle, {
						className: "w-4 h-4 text-emerald-300 shrink-0 mt-0.5",
						"aria-hidden": "true"
					}) : /* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, {
						className: "w-4 h-4 text-amber-300 shrink-0 mt-0.5",
						"aria-hidden": "true"
					}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: `font-bold ${waStatus?.sent ? "text-emerald-300" : "text-amber-300"}`,
							children: waStatus?.sent ? "Notifikasi WhatsApp Otomatis Terkirim" : waStatus?.status === "duplicate_skipped" ? "Notifikasi WhatsApp Sebelumnya Dilewati" : "Notifikasi WhatsApp Otomatis Belum Terkirim"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("p", {
							className: "opacity-90",
							children: waStatus?.sent ? `QR Code & Nomor BIB ${bibValue} sudah dikirim otomatis ke WhatsApp +${waStatus.phone || waDigits} tanpa perlu klik manual.` : waStatus?.message || "Gateway WhatsApp otomatis belum merespons. Anda dapat menekan \"Kirim Ulang WA\", \"Kirim ke WhatsApp\", atau mengunduh E-Ticket PNG di bawah ini."
						})]
					})]
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-3 justify-center",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => void handleDownloadPng(),
						className: "inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm shadow-lg transition cursor-pointer touch-manipulation",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Download, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Unduh E-Ticket (PNG)" })]
					}),
					!waStatus?.sent && /* @__PURE__ */ import_jsx_runtime.jsxs("a", {
						href: waShareUrl,
						target: "_blank",
						rel: "noopener noreferrer",
						className: "inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-bold text-sm shadow-lg transition touch-manipulation",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(MessageCircle, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Kirim ke WhatsApp" })]
					}),
					bibValue !== "-" && /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: () => void handleResendWa(),
						disabled: resendingWa,
						className: "inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-emerald-100 font-semibold text-sm border border-white/15 transition cursor-pointer touch-manipulation disabled:opacity-60",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, {
							className: `w-4 h-4 ${resendingWa ? "animate-spin" : ""}`,
							"aria-hidden": "true"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: resendingWa ? "Mengirim Ulang..." : "Kirim Ulang WA" })]
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
						type: "button",
						onClick: onRegisterAnother,
						className: `inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/15 transition cursor-pointer touch-manipulation ${waStatus?.sent || bibValue === "-" ? "sm:col-span-2" : ""}`,
						children: [/* @__PURE__ */ import_jsx_runtime.jsx(Plus, {
							className: "w-4 h-4",
							"aria-hidden": "true"
						}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "Daftarkan Peserta Lain (Maks. 2/NIP)" })]
					})
				]
			})
		]
	});
}
// src/components/ParticipantPage.tsx
function parseDobDate(rawVal) {
	const s = rawVal.trim();
	if (!s) return null;
	const isoMatch = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
	if (isoMatch) {
		const y = parseInt(isoMatch[1], 10);
		const m = parseInt(isoMatch[2], 10) - 1;
		const d = parseInt(isoMatch[3], 10);
		const dt = new Date(y, m, d);
		if (dt.getFullYear() === y && dt.getMonth() === m && dt.getDate() === d) return dt;
	}
	return null;
}
function computeAge(dobStr) {
	const dob = parseDobDate(dobStr);
	if (!dob) return "";
	const today = /* @__PURE__ */ new Date();
	let age = today.getFullYear() - dob.getFullYear();
	const monthDiff = today.getMonth() - dob.getMonth();
	if (monthDiff < 0 || monthDiff === 0 && today.getDate() < dob.getDate()) age -= 1;
	return age >= 0 ? String(age) : "0";
}
function ParticipantPage({ summary, summaryLoading, onRefreshSummary, onOpenQuotaModal, logoDataUrl, onNotify, toast, toastClasses, onCloseToast }) {
	const [nipInput, setNipInput] = import_react.useState("");
	const [checkingNip, setCheckingNip] = import_react.useState(false);
	const [nipResult, setNipResult] = import_react.useState(null);
	const [nama, setNama] = import_react.useState("");
	const [namaBib, setNamaBib] = import_react.useState("");
	const [gender, setGender] = import_react.useState("");
	const [tglLahir, setTglLahir] = import_react.useState("");
	const [usia, setUsia] = import_react.useState("");
	const [wa, setWa] = import_react.useState("");
	const [email, setEmail] = import_react.useState("");
	const [darurat, setDarurat] = import_react.useState("");
	const [medis, setMedis] = import_react.useState("");
	const [agreement, setAgreement] = import_react.useState(false);
	const [submitting, setSubmitting] = import_react.useState(false);
	const [ticket, setTicket] = import_react.useState(null);
	const isNipVerified = Boolean(nipResult?.valid && nipResult?.registered && !nipResult?.isQuotaFull);
	const handleNipInputChange = (value) => {
		const upper = value.toUpperCase();
		setNipInput(upper);
		if (nipResult && nipResult.nip !== upper.trim()) setNipResult(null);
	};
	const handleCheckNip = async () => {
		const clean = nipInput.trim().toUpperCase();
		if (!clean) {
			onNotify("Silakan masukkan NIP Karyawan terlebih dahulu.", "warning");
			return;
		}
		setCheckingNip(true);
		try {
			const res = await checkNipEligibility(clean);
			setNipResult(res);
			if (!res.valid || !res.registered) onNotify(res.message || "NIP tidak terdaftar.", "error");
			else if (res.isQuotaFull) onNotify(res.message || "Kuota NIP sudah penuh.", "warning");
		} catch (err) {
			onNotify(`Gagal memverifikasi NIP: ${err instanceof Error ? err.message : "Gangguan koneksi ke Google Sheets."}`, "error");
		} finally {
			setCheckingNip(false);
		}
	};
	const handleDobChange = (value) => {
		setTglLahir(value);
		setUsia(computeAge(value));
	};
	const handleSubmit = async (e) => {
		e.preventDefault();
		if (submitting) return;
		if (!isNipVerified || !nipResult?.nip) {
			onNotify("Silakan verifikasi NIP Karyawan terlebih dahulu dan pastikan kuota masih tersedia.", "error");
			return;
		}
		const calculatedAge = tglLahir ? computeAge(tglLahir) : usia;
		if (calculatedAge && calculatedAge !== usia) setUsia(calculatedAge);
		const missing = [];
		if (!nama.trim()) missing.push("Nama Lengkap");
		if (!namaBib.trim()) missing.push("Nama di BIB");
		if (!gender.trim()) missing.push("Jenis Kelamin");
		if (!tglLahir.trim()) missing.push("Tanggal Lahir");
		if (!calculatedAge) missing.push("Usia (pilih tanggal lahir valid)");
		if (!wa.trim()) missing.push("Nomor WhatsApp");
		if (!email.trim()) missing.push("Alamat Email");
		if (!darurat.trim()) missing.push("Kontak Darurat");
		if (!medis.trim()) missing.push("Riwayat Medis");
		if (!agreement) missing.push("Centang Persetujuan Pernyataan");
		if (missing.length > 0) {
			onNotify(`Lengkapi kolom wajib berikut sebelum mendaftar: ${missing.join(", ")}.`, "error");
			return;
		}
		setSubmitting(true);
		try {
			const res = await registerParticipant({
				nip: nipResult.nip,
				nama: nama.trim(),
				namaBib: namaBib.trim().toUpperCase().slice(0, 12),
				gender,
				tglLahir,
				usia: calculatedAge,
				wa: wa.trim(),
				email: email.trim(),
				kategori: "Fun Run",
				jersey: "-",
				darurat: darurat.trim(),
				medis: medis.trim()
			});
			if (res && res.success) {
				setTicket(res);
				onRefreshSummary();
				onNotify(res.duplicatePrevented ? `Data atas nama ${res.nama} sudah terdaftar (BIB ${res.bib}).` : `Pendaftaran berhasil! Nomor BIB Anda: ${res.bib}.`, "success");
			} else onNotify(res?.message || "Terjadi kesalahan saat menyimpan ke Spreadsheet.", "error");
		} catch (err) {
			onNotify(`Gagal menyimpan data: ${err instanceof Error ? err.message : "Gangguan jaringan."}`, "error");
		} finally {
			setSubmitting(false);
		}
	};
	const resetForAnotherParticipant = () => {
		const savedNip = nipResult?.nip || nipInput;
		setTicket(null);
		setNama("");
		setNamaBib("");
		setGender("");
		setTglLahir("");
		setUsia("");
		setWa("");
		setEmail("");
		setDarurat("");
		setMedis("");
		setAgreement(false);
		setNipInput(savedNip);
		if (savedNip) (async () => {
			setCheckingNip(true);
			try {
				const updated = await checkNipEligibility(savedNip);
				setNipResult(updated);
			} catch {
				setNipResult(null);
			} finally {
				setCheckingNip(false);
			}
		})();
	};
	const maxTotal = summary?.maxTotalQuota ?? EVENT_CONFIG.maxTotalQuota;
	const totalRegistered = summary?.totalRegistered ?? 0;
	const remainingQuota = summary?.remainingQuota ?? maxTotal;
	const deadline = summary?.deadline || EVENT_CONFIG.registrationDeadline;
	const isQuotaClosed = Boolean(summary?.isClosed || summary && remainingQuota <= 0);
	return /* @__PURE__ */ import_jsx_runtime.jsxs(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ import_jsx_runtime.jsx("header", {
			className: "glass rounded-3xl p-6 md:p-8",
			children: /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "flex flex-col md:flex-row items-center gap-6",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "shrink-0 flex flex-col items-center",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(CompanyLogo, {
						logoDataUrl,
						sizeClass: "w-20 h-20 md:w-24 md:h-24"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "text-[10px] font-bold tracking-widest uppercase text-amber-300 mt-2",
						children: "OFFICIAL EVENT"
					})]
				}), /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "text-center md:text-left flex-1",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/30 text-amber-300 text-xs font-semibold tracking-wider uppercase mb-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Moon, {
								className: "w-3.5 h-3.5",
								"aria-hidden": "true"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "PORTAL PENDAFTARAN KARYAWAN & KELUARGA • 2027" })]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("h1", {
							className: "text-2xl md:text-3xl font-extrabold tracking-tight text-white leading-tight",
							children: [
								"BERLARI MENJEMPUT BERKAH,",
								/* @__PURE__ */ import_jsx_runtime.jsx("br", { className: "hidden md:inline" }),
								" ",
								/* @__PURE__ */ import_jsx_runtime.jsx("span", {
									className: "text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-yellow-200 to-emerald-300",
									children: "MELANGKAH MENUJU RAMADHAN"
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "flex flex-wrap items-center justify-center md:justify-start gap-2 mt-3",
							children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "text-xs text-emerald-100/80",
								children: [
									"Maksimal ",
									/* @__PURE__ */ import_jsx_runtime.jsxs("strong", { children: [EVENT_CONFIG.maxQuotaPerNip, " Peserta per NIP"] }),
									" • Batas Akhir:",
									" ",
									/* @__PURE__ */ import_jsx_runtime.jsx("strong", {
										className: "text-amber-300",
										children: deadline
									})
								]
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
								type: "button",
								onClick: onOpenQuotaModal,
								className: `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-[11px] font-bold transition cursor-pointer touch-manipulation tabular-nums ${isQuotaClosed ? "bg-rose-500/20 hover:bg-rose-500/30 border-rose-400/45 text-rose-200" : "bg-amber-400/20 hover:bg-amber-400/30 border-amber-400/40 text-amber-300"}`,
								children: [/* @__PURE__ */ import_jsx_runtime.jsx(ChartColumn, {
									className: "w-3 h-3",
									"aria-hidden": "true"
								}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: isQuotaClosed ? `Kuota Penuh (${maxTotal}/${maxTotal})` : `Cek Sisa Kuota (${summaryLoading && !summary ? "..." : remainingQuota}/${maxTotal})` })]
							})]
						})
					]
				})]
			})
		}),
		toast && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			role: "status",
			className: `p-4 rounded-2xl border text-xs font-semibold flex items-center justify-between gap-3 ${toastClasses[toast.type]}`,
			children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: toast.message }), /* @__PURE__ */ import_jsx_runtime.jsx("button", {
				type: "button",
				onClick: onCloseToast,
				"aria-label": "Tutup notifikasi",
				className: "text-white/70 hover:text-white px-2 cursor-pointer shrink-0",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(X, { className: "w-4 h-4" })
			})]
		}),
		ticket ? /* @__PURE__ */ import_jsx_runtime.jsx(ETicketCard, {
			ticket,
			logoDataUrl,
			onRegisterAnother: resetForAnotherParticipant,
			onNotify
		}) : isQuotaClosed ? /* @__PURE__ */ import_jsx_runtime.jsxs("section", {
			className: "glass-modal-closed rounded-3xl p-8 md:p-10 text-center space-y-5",
			children: [
				/* @__PURE__ */ import_jsx_runtime.jsx("div", {
					className: "w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center mx-auto text-rose-300",
					children: /* @__PURE__ */ import_jsx_runtime.jsx(Lock, {
						className: "w-7 h-7",
						"aria-hidden": "true"
					})
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
					className: "space-y-2 max-w-md mx-auto",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "inline-flex items-center px-3.5 py-1 rounded-full bg-rose-500/20 border border-rose-400/50 text-rose-200 text-xs font-extrabold uppercase tracking-wider",
							children: "PENDAFTARAN DITUTUP"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("h2", {
							className: "text-2xl font-extrabold text-white",
							children: [
								"Kuota ",
								maxTotal,
								" Peserta Sudah Terpenuhi"
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-sm text-emerald-100/80 leading-relaxed",
							children: [
								"Terima kasih atas antusiasme Anda. Seluruh slot Fun Run Ramadhan 2027 (",
								totalRegistered,
								"/",
								maxTotal,
								") telah terisi sehingga formulir pendaftaran dikunci otomatis."
							]
						})
					]
				}),
				/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
					type: "button",
					onClick: onRefreshSummary,
					disabled: summaryLoading,
					className: "inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-white font-semibold text-xs transition cursor-pointer disabled:opacity-50",
					children: [/* @__PURE__ */ import_jsx_runtime.jsx(RefreshCw, {
						className: `w-3.5 h-3.5 ${summaryLoading ? "animate-spin" : ""}`,
						"aria-hidden": "true"
					}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: summaryLoading ? "Memeriksa..." : "Cek Ulang Status Kuota" })]
				})
			]
		}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
			className: "glass rounded-3xl p-6 md:p-10 space-y-6",
			children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "p-5 md:p-6 rounded-2xl bg-emerald-950/75 border border-amber-400/40 space-y-4",
				children: [
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
						/* @__PURE__ */ import_jsx_runtime.jsx("span", {
							className: "inline-block px-2.5 py-0.5 rounded-md bg-amber-400 text-emerald-950 text-[11px] font-extrabold uppercase",
							children: "Langkah 1 • Wajib"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
							className: "text-lg font-bold text-white mt-1",
							children: "Verifikasi NIP Karyawan"
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
							className: "text-xs text-emerald-200/75",
							children: [
								"Masukkan NIP Karyawan untuk mengecek status kepesertaan & sisa kuota (Maks.",
								" ",
								/* @__PURE__ */ import_jsx_runtime.jsxs("strong", { children: [EVENT_CONFIG.maxQuotaPerNip, " orang/NIP"] }),
								")."
							]
						})
					] }),
					/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
						className: "flex flex-col sm:flex-row gap-3",
						children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
							type: "text",
							value: nipInput,
							onChange: (e) => handleNipInputChange(e.target.value),
							onKeyDown: (e) => {
								if (e.key === "Enter") {
									e.preventDefault();
									handleCheckNip();
								}
							},
							placeholder: "Masukkan NIP Karyawan (Contoh: EMP001 atau 9299)",
							"aria-label": "NIP Karyawan",
							className: "w-full px-4 py-3.5 rounded-xl input-glass text-sm uppercase font-bold tracking-wider"
						}), /* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "button",
							onClick: () => void handleCheckNip(),
							disabled: checkingNip,
							className: "px-6 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-extrabold text-sm shrink-0 shadow-lg transition cursor-pointer touch-manipulation inline-flex items-center justify-center gap-2 disabled:opacity-60",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx(Search, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: checkingNip ? "Memeriksa NIP..." : "Cek NIP & Kuota" })]
						})]
					}),
					nipResult && /* @__PURE__ */ import_jsx_runtime.jsx("div", {
						className: "pt-2",
						children: !nipResult.valid || !nipResult.registered ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "p-4 rounded-2xl bg-rose-500/20 border border-rose-400/50 text-rose-100 space-y-1.5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex items-center gap-2 font-extrabold text-rose-300 text-sm",
									children: [/* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, {
										className: "w-4 h-4 shrink-0",
										"aria-hidden": "true"
									}), /* @__PURE__ */ import_jsx_runtime.jsx("span", { children: "AKSES REGISTRASI DITOLAK" })]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-xs leading-relaxed",
									children: nipResult.message || "NIP tidak valid atau gagal terhubung ke database."
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] text-rose-200/75",
									children: "Pastikan NIP yang dimasukkan benar atau hubungi bagian HR / Panitia jika NIP Anda belum tercantum."
								})
							]
						}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: `p-4 rounded-2xl border space-y-2 ${nipResult.isQuotaFull ? "bg-amber-500/20 border-amber-400/60 text-amber-100" : "bg-emerald-500/15 border-emerald-400/40 text-emerald-100"}`,
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex flex-wrap items-center justify-between gap-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: `text-xs font-extrabold uppercase inline-flex items-center gap-1.5 ${nipResult.isQuotaFull ? "text-amber-300" : "text-emerald-300"}`,
										children: [nipResult.isQuotaFull ? /* @__PURE__ */ import_jsx_runtime.jsx(TriangleAlert, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}) : /* @__PURE__ */ import_jsx_runtime.jsx(CircleCheck, {
											className: "w-3.5 h-3.5",
											"aria-hidden": "true"
										}), nipResult.isQuotaFull ? `KUOTA NIP SUDAH PENUH (${nipResult.usedQuota}/${nipResult.maxQuota})` : "NIP TERVERIFIKASI"]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-sm font-bold text-white mt-0.5",
										children: [
											nipResult.namaKaryawan,
											" ",
											/* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "text-xs font-normal text-emerald-200/75",
												children: ["• ", nipResult.isQuotaFull ? nipResult.nip : nipResult.divisi || "Karyawan"]
											})
										]
									})] }), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: `px-3 py-1 rounded-full text-xs font-extrabold ${nipResult.isQuotaFull ? "bg-rose-500/30 border border-rose-400/50 text-rose-200" : "bg-amber-400 text-emerald-950"}`,
										children: nipResult.isQuotaFull ? "Sisa Kuota: 0" : `Sisa Kuota: ${nipResult.remainingQuota} dari ${nipResult.maxQuota}`
									})]
								}),
								/* @__PURE__ */ import_jsx_runtime.jsx("p", {
									className: "text-[11px] opacity-85 leading-relaxed",
									children: nipResult.isQuotaFull ? nipResult.message : `Maksimal kuota pendaftaran adalah ${EVENT_CONFIG.maxQuotaPerNip} peserta per NIP. Nomor BIB diberikan otomatis berurutan mulai dari ${EVENT_CONFIG.bibStartNumber}.`
								}),
								nipResult.registeredList && nipResult.registeredList.length > 0 ? /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-3 pt-3 border-t border-white/10",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
										className: "text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-2",
										children: [
											"Daftar Peserta Terdaftar pada NIP ",
											nipResult.nip,
											" (",
											nipResult.usedQuota,
											"/",
											nipResult.maxQuota,
											"):"
										]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("div", {
										className: "space-y-1.5",
										children: nipResult.registeredList.map((item, idx) => /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
											className: "flex items-center justify-between px-3 py-2 rounded-xl bg-black/30 border border-white/10 text-xs",
											children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
												className: "flex items-center gap-2",
												children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "w-5 h-5 rounded-full bg-amber-400/20 text-amber-300 font-bold flex items-center justify-center text-[11px]",
													children: idx + 1
												}), /* @__PURE__ */ import_jsx_runtime.jsx("span", {
													className: "font-bold text-white",
													children: item.nama
												})]
											}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
												className: "text-[11px] text-emerald-200/80 font-mono",
												children: ["BIB: ", item.bib]
											})]
										}, `${item.bib}-${idx}`))
									})]
								}) : /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "mt-3 pt-3 border-t border-white/10 text-xs text-emerald-200/75",
									children: [
										"Belum ada peserta yang didaftarkan menggunakan NIP ",
										/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: nipResult.nip }),
										"."
									]
								})
							]
						})
					})
				]
			}), isNipVerified && /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "space-y-6 pt-2 border-t border-white/10",
				children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [
					/* @__PURE__ */ import_jsx_runtime.jsx("span", {
						className: "inline-block px-2.5 py-0.5 rounded-md bg-emerald-400/20 border border-emerald-400/40 text-emerald-300 text-[11px] font-extrabold uppercase",
						children: "Langkah 2 • Semua Kolom Wajib Diisi"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsx("h2", {
						className: "text-xl font-bold text-white mt-1",
						children: "Biodata Peserta"
					}),
					/* @__PURE__ */ import_jsx_runtime.jsxs("p", {
						className: "text-xs text-emerald-200/70 mt-0.5",
						children: [
							"Seluruh kolom di bawah ini bersifat wajib (",
							/* @__PURE__ */ import_jsx_runtime.jsx("span", {
								className: "text-amber-400",
								children: "*"
							}),
							")."
						]
					})
				] }), /* @__PURE__ */ import_jsx_runtime.jsxs("form", {
					onSubmit: (e) => void handleSubmit(e),
					noValidate: true,
					className: "space-y-6",
					children: [
						/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
							className: "grid grid-cols-1 md:grid-cols-2 gap-5",
							children: [
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									htmlFor: "regNama",
									className: "block text-xs font-semibold text-emerald-200 mb-1.5",
									children: ["Nama Lengkap Peserta (Sesuai KTP) ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-amber-400",
										children: "*"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									id: "regNama",
									type: "text",
									value: nama,
									onChange: (e) => setNama(e.target.value),
									placeholder: "Contoh: NOVIA HENDRI",
									className: "w-full px-4 py-3 rounded-xl input-glass text-sm"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "flex justify-between items-center mb-1.5",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
										htmlFor: "regNamaBib",
										className: "block text-xs font-semibold text-emerald-200",
										children: ["Nama di BIB (Maks. 12 Karakter) ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-amber-400",
											children: "*"
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
										className: "text-[11px] text-amber-300 font-mono tabular-nums",
										children: [namaBib.length, "/12"]
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									id: "regNamaBib",
									type: "text",
									maxLength: 12,
									value: namaBib,
									onChange: (e) => setNamaBib(e.target.value.toUpperCase()),
									placeholder: "Contoh: HENDRI",
									className: "w-full px-4 py-3 rounded-xl input-glass text-sm uppercase font-bold tracking-wider"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									htmlFor: "regGender",
									className: "block text-xs font-semibold text-emerald-200 mb-1.5",
									children: ["Jenis Kelamin ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-amber-400",
										children: "*"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsxs("select", {
									id: "regGender",
									value: gender,
									onChange: (e) => setGender(e.target.value),
									className: "w-full px-4 py-3 rounded-xl input-glass text-sm",
									children: [
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "",
											children: "-- Pilih Jenis Kelamin --"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "Laki-laki",
											children: "Laki-laki"
										}),
										/* @__PURE__ */ import_jsx_runtime.jsx("option", {
											value: "Perempuan",
											children: "Perempuan"
										})
									]
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									htmlFor: "regTglLahir",
									className: "block text-xs font-semibold text-emerald-200 mb-1.5",
									children: ["Tanggal Lahir ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-amber-400",
										children: "*"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									id: "regTglLahir",
									type: "date",
									value: tglLahir,
									onChange: (e) => handleDobChange(e.target.value),
									className: "w-full px-4 py-3 rounded-xl input-glass text-sm"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									htmlFor: "regUsia",
									className: "block text-xs font-semibold text-emerald-200 mb-1.5",
									children: ["Usia (Otomatis) ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-amber-400",
										children: "*"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									id: "regUsia",
									type: "number",
									readOnly: true,
									value: usia,
									placeholder: "Terisi otomatis dari tanggal lahir",
									className: "w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-amber-300 font-bold text-sm cursor-not-allowed tabular-nums"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									htmlFor: "regWa",
									className: "block text-xs font-semibold text-emerald-200 mb-1.5",
									children: ["Nomor WhatsApp Aktif ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-amber-400",
										children: "*"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									id: "regWa",
									type: "tel",
									value: wa,
									onChange: (e) => setWa(e.target.value),
									placeholder: "Contoh: 081234567890",
									className: "w-full px-4 py-3 rounded-xl input-glass text-sm"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									htmlFor: "regEmail",
									className: "block text-xs font-semibold text-emerald-200 mb-1.5",
									children: ["Alamat Email Aktif ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-amber-400",
										children: "*"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									id: "regEmail",
									type: "email",
									value: email,
									onChange: (e) => setEmail(e.target.value),
									placeholder: "nama@perusahaan.co.id",
									className: "w-full px-4 py-3 rounded-xl input-glass text-sm"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", { children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
									htmlFor: "regDarurat",
									className: "block text-xs font-semibold text-emerald-200 mb-1.5",
									children: ["Kontak Darurat (Nama & No. HP) ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-amber-400",
										children: "*"
									})]
								}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
									id: "regDarurat",
									type: "text",
									value: darurat,
									onChange: (e) => setDarurat(e.target.value),
									placeholder: "Contoh: ARSY (081298765432)",
									className: "w-full px-4 py-3 rounded-xl input-glass text-sm"
								})] }),
								/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
									className: "md:col-span-2",
									children: [/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
										htmlFor: "regMedis",
										className: "block text-xs font-semibold text-emerald-200 mb-1.5",
										children: ["Riwayat Medis / Kondisi Kesehatan ", /* @__PURE__ */ import_jsx_runtime.jsx("span", {
											className: "text-amber-400",
											children: "*"
										})]
									}), /* @__PURE__ */ import_jsx_runtime.jsx("input", {
										id: "regMedis",
										type: "text",
										value: medis,
										onChange: (e) => setMedis(e.target.value),
										placeholder: "Wajib diisi (Contoh: Tidak ada / Asma ringan / Alergi obat)",
										className: "w-full px-4 py-3 rounded-xl input-glass text-sm"
									})]
								})
							]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("label", {
							className: "flex items-start gap-3 cursor-pointer select-none",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("input", {
								type: "checkbox",
								checked: agreement,
								onChange: (e) => setAgreement(e.target.checked),
								className: "mt-1 w-4 h-4 rounded accent-amber-400 shrink-0"
							}), /* @__PURE__ */ import_jsx_runtime.jsxs("span", {
								className: "text-xs text-emerald-100/80 leading-relaxed",
								children: [
									"Saya menyatakan bahwa data yang diinput benar, peserta merupakan karyawan atau keluarga inti karyawan bersangkutan, dan dalam kondisi sehat jasmani untuk mengikuti",
									" ",
									/* @__PURE__ */ import_jsx_runtime.jsx("strong", { children: "Fun Run Ramadhan 2027" }),
									". ",
									/* @__PURE__ */ import_jsx_runtime.jsx("span", {
										className: "text-amber-400",
										children: "*"
									})
								]
							})]
						}),
						/* @__PURE__ */ import_jsx_runtime.jsxs("button", {
							type: "submit",
							disabled: submitting,
							className: "w-full py-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-yellow-300 text-emerald-950 font-extrabold text-base shadow-xl shadow-amber-500/20 transition transform active:scale-[0.99] touch-manipulation cursor-pointer inline-flex items-center justify-center gap-2 disabled:opacity-60",
							children: [/* @__PURE__ */ import_jsx_runtime.jsx("span", { children: submitting ? "Menyimpan ke Spreadsheet..." : "Daftar Sekarang & Dapatkan QR Code E-Ticket" }), !submitting && /* @__PURE__ */ import_jsx_runtime.jsx(Sparkles, {
								className: "w-4 h-4",
								"aria-hidden": "true"
							})]
						})
					]
				})]
			})]
		})
	] });
}
// src/PesertaApp.tsx
function PesertaApp() {
	const [summary, setSummary] = import_react.useState(null);
	const [summaryLoading, setSummaryLoading] = import_react.useState(false);
	const [logoDataUrl, setLogoDataUrl] = import_react.useState(null);
	const [quotaModalOpen, setQuotaModalOpen] = import_react.useState(true);
	const [toast, setToast] = import_react.useState(null);
	const notify = import_react.useCallback((message, type) => {
		setToast({
			id: Date.now(),
			message,
			type
		});
	}, []);
	import_react.useEffect(() => {
		if (!toast) return;
		const timer = window.setTimeout(() => setToast(null), 6500);
		return () => window.clearTimeout(timer);
	}, [toast]);
	const refreshSummary = import_react.useCallback(async () => {
		setSummaryLoading(true);
		try {
			const data = await fetchRegistrationSummary();
			setSummary(data);
		} catch {} finally {
			setSummaryLoading(false);
		}
	}, []);
	const loadLogo = import_react.useCallback(async () => {
		try {
			const res = await fetchCompanyLogoDataUrl(EVENT_CONFIG.logoFileId);
			if (res?.success && res.dataUrl) setLogoDataUrl(res.dataUrl);
		} catch {}
	}, []);
	import_react.useEffect(() => {
		refreshSummary();
		loadLogo();
	}, [refreshSummary, loadLogo]);
	return /* @__PURE__ */ import_jsx_runtime.jsxs("div", {
		className: "min-h-screen selection:bg-amber-400 selection:text-emerald-950 relative",
		children: [
			/* @__PURE__ */ import_jsx_runtime.jsxs("div", {
				className: "fixed inset-0 pointer-events-none overflow-hidden z-0",
				children: [/* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "absolute -top-32 -left-32 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl" }), /* @__PURE__ */ import_jsx_runtime.jsx("div", { className: "absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-amber-500/15 blur-3xl" })]
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx("div", {
				className: "relative z-10 max-w-4xl mx-auto px-4 py-6 md:py-10 space-y-6",
				children: /* @__PURE__ */ import_jsx_runtime.jsx(ParticipantPage, {
					summary,
					summaryLoading,
					onRefreshSummary: () => void refreshSummary(),
					onOpenQuotaModal: () => {
						setQuotaModalOpen(true);
						refreshSummary();
					},
					logoDataUrl,
					onNotify: notify,
					toast,
					toastClasses: {
						success: "bg-emerald-500/20 border-emerald-400/50 text-emerald-200",
						info: "bg-emerald-500/20 border-emerald-400/50 text-emerald-200",
						warning: "bg-amber-500/20 border-amber-400/50 text-amber-200",
						error: "bg-rose-500/20 border-rose-400/50 text-rose-200"
					},
					onCloseToast: () => setToast(null)
				})
			}),
			/* @__PURE__ */ import_jsx_runtime.jsx(QuotaModal, {
				open: quotaModalOpen,
				onClose: () => setQuotaModalOpen(false),
				summary,
				loading: summaryLoading,
				onRefresh: () => void refreshSummary()
			})
		]
	});
}
// src/App.tsx
function isPanitiaQuery() {
	try {
		return (new URLSearchParams(window.location.search).get("page") || "").toLowerCase() === "panitia";
	} catch {
		return false;
	}
}
function App() {
	return isPanitiaQuery() ? /* @__PURE__ */ import_jsx_runtime.jsx(PanitiaApp, {}) : /* @__PURE__ */ import_jsx_runtime.jsx(PesertaApp, {});
}
// src/main.tsx
import_client.createRoot(document.getElementById("root")).render(/* @__PURE__ */ import_jsx_runtime.jsx(App, {}));
