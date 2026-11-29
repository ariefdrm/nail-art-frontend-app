import { Reveal } from '@/components/common/reveal'

const STEPS = [
  { title: 'Pilih layanan', body: 'Lihat daftar layanan dan harganya, lalu pilih yang Anda mau.' },
  { title: 'Pilih jam', body: 'Hanya jam yang masih kosong yang ditampilkan.' },
  { title: 'Isi data', body: 'Cukup nama dan nomor HP. Tanpa akun, tanpa kata sandi.' },
  {
    title: 'Tunggu konfirmasi',
    body: 'Pemilik studio mengonfirmasi pesanan. Cek statusnya kapan saja dengan kode booking.',
  },
] as const

/** A real sequence, so the numbering carries meaning. */
export function HowToOrder() {
  return (
    <section className="py-12 md:py-16" aria-labelledby="steps-title">
      <div className="rounded-2xl bg-primary px-6 py-12 text-primary-foreground sm:px-10 md:py-14">
        <p className="text-xs font-semibold tracking-widest text-gold uppercase">
          Cara Mudah Reservasi di The Nail Palace
        </p>
        <h2
          id="steps-title"
          className="mt-2 font-display text-3xl font-bold tracking-tight md:text-4xl"
        >
          4 Langkah Cantik Tanpa Khawatir Jadwal Bentrok
        </h2>

        <ol className="mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
          {STEPS.map((step, index) => (
            <li key={step.title}>
              <Reveal index={index}>
                <div className="flex items-start gap-3">
                  <span
                    aria-hidden
                    className="font-display text-2xl leading-none font-bold text-gold tabular-nums"
                  >
                    0{index + 1}
                  </span>
                  <div>
                    <h3 className="text-base font-semibold">{step.title}</h3>
                    <p className="mt-1.5 text-sm text-primary-foreground/80">{step.body}</p>
                  </div>
                </div>
              </Reveal>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
