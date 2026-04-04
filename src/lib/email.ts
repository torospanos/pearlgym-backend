import nodemailer from "nodemailer"

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: Number(process.env.SMTP_PORT) || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
})

const FROM = process.env.SMTP_FROM || process.env.SMTP_USER || "noreply@example.com"
const SITE_NAME = process.env.SITE_NAME || "Pazaryeri"
const STORE_URL = process.env.STORE_CORS || "http://localhost:8000"

export async function sendVendorApprovedEmail(vendorEmail: string, vendorName: string) {
  await transporter.sendMail({
    from: `"${SITE_NAME}" <${FROM}>`,
    to: vendorEmail,
    subject: `Satıcı başvurunuz onaylandı — ${SITE_NAME}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
        <h2 style="color:#1a1a1a">Tebrikler, ${vendorName}!</h2>
        <p>Satıcı başvurunuz onaylandı. Artık ürünlerinizi platformumuzda satışa sunabilirsiniz.</p>
        <a href="${STORE_URL}/vendor-panel"
           style="display:inline-block;margin-top:16px;padding:12px 24px;background:#000;color:#fff;text-decoration:none;border-radius:6px">
          Satıcı Paneline Git
        </a>
        <p style="margin-top:32px;color:#666;font-size:13px">${SITE_NAME}</p>
      </div>
    `,
  })
}

export async function sendVendorRejectedEmail(vendorEmail: string, vendorName: string) {
  await transporter.sendMail({
    from: `"${SITE_NAME}" <${FROM}>`,
    to: vendorEmail,
    subject: `Satıcı başvurunuz hakkında — ${SITE_NAME}`,
    html: `
      <div style="font-family:sans-serif;max-width:560px;margin:0 auto">
        <h2 style="color:#1a1a1a">Merhaba, ${vendorName}</h2>
        <p>Satıcı başvurunuzu inceledik; ancak şu an için uygun bulmadık.</p>
        <p>Daha fazla bilgi için bizimle iletişime geçebilirsiniz.</p>
        <p style="margin-top:32px;color:#666;font-size:13px">${SITE_NAME}</p>
      </div>
    `,
  })
}
