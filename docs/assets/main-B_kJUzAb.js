import { C as require_client, S as createLucideIcon, _ as RefreshCw, a as fetchRegistrationSummary, d as require_jsx_runtime, f as EVENT_CONFIG, g as TriangleAlert, h as X, n as checkNipEligibility, o as registerParticipant, r as fetchCompanyLogoDataUrl, u as CompanyLogo, w as require_react, x as CircleCheck, y as Lock } from "./src-BUKW5LJK.js";
import { a as ChartColumn, i as Sparkles, n as ETicketCard, r as QuotaModal, t as UmumApp } from "./UmumApp-D9kxwxoP.js";
import { t as PanitiaApp } from "./PanitiaApp-C3DYBF0O.js";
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
var Search = createLucideIcon("search", [["path", {
	d: "m21 21-4.34-4.34",
	key: "14j7rj"
}], ["circle", {
	cx: "11",
	cy: "11",
	r: "8",
	key: "4ej97u"
}]]);
// src/components/ParticipantPage.tsx
var import_client = require_client();
var import_react = require_react();
var import_jsx_runtime = require_jsx_runtime();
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
function getPageQuery() {
	try {
		return (new URLSearchParams(window.location.search).get("page") || "").toLowerCase();
	} catch {
		return "";
	}
}
function App() {
	const page = getPageQuery();
	if (page === "panitia") return /* @__PURE__ */ import_jsx_runtime.jsx(PanitiaApp, {});
	if (page === "umum") return /* @__PURE__ */ import_jsx_runtime.jsx(UmumApp, {});
	return /* @__PURE__ */ import_jsx_runtime.jsx(PesertaApp, {});
}
// src/main.tsx
import_client.createRoot(document.getElementById("root")).render(/* @__PURE__ */ import_jsx_runtime.jsx(App, {}));
