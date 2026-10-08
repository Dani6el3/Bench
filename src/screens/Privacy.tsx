export function Privacy() {
  return (
    <article className="account-page">
      <a className="back-link" href="#/me">
        ← Me
      </a>
      <div className="page-heading">
        <p className="eyebrow">PRIVACY · DRAFT / 4 OCTOBER 2026</p>
        <h1>Your learning belongs to you.</h1>
      </div>
      <section className="settings-section">
        <h2>Guest by default</h2>
        <p>
          Manuals, searches and Bench Mode need no account. Guest learning
          records, notes, settings and photos stay in this browser. No patient
          data, phone number or clinical identifiers should be entered.
        </p>
      </section>
      <section className="settings-section">
        <h2>When you choose an account</h2>
        <p>
          Supabase handles your email, password authentication and session.
          Google sign-in provides your identity and, if available, name and
          photo. Bench never stores your password. Your profile, bookmarks,
          study progress, completed learning dates for your streak, posting, reading position, text notes and personal
          local-setup entries and personal photos sync to the configured Supabase project. Competency observations are shared only with the assessor account you designate; names and qualifications on reviews are self-declared. Photos use private storage. A Google avatar may request an image from
          Google; initials are the offline fallback.
        </p>
        <p>
          Guest work is merged into your account at sign-in, with an exportable
          backup for conflicting values. Sync is optional: stay in guest mode if
          you do not want this transfer.
        </p>
      </section>
      <section className="settings-section">
        <h2>Location and controller — must be completed before launch</h2>
        <p>
          Supabase project region:{" "}
          <strong>
            {import.meta.env.VITE_DATA_REGION ||
              "NOT CONFIGURED — confirm actual project location"}
          </strong>
          .
        </p>
        <p>
          Controller/privacy contact:{" "}
          <strong>
            {import.meta.env.VITE_PRIVACY_CONTACT ||
              "NOT CONFIGURED — owner must supply contact details"}
          </strong>
          .
        </p>
        <p>
          The owner must document the purposes and lawful basis, subprocessors,
          retention and backup deletion periods, and safeguards for any transfer
          outside Nigeria before production signup. This draft does not claim
          compliance with the Nigeria Data Protection Act 2023.
        </p>
      </section>
      <section className="settings-section">
        <h2>Your choices and rights</h2>
        <p>
          Edit your profile, export your learning data, sign out, or delete your
          account under Me → Profile. The Nigerian framework includes rights
          concerning access, correction, deletion and complaints; contact the
          named controller or the Nigeria Data Protection Commission. Offline
          device copies cannot be erased remotely while disconnected.
        </p>
        <p>
          Normal sign-out hides your account’s local data from guest mode. Use
          shared-device sign-out to remove that copy. Unsynced changes must be
          exported or synced first. Keep your device secure; a browser cache is
          not protection from someone with access to your operating-system
          account.
        </p>
        <a
          className="text-link"
          href="https://www.ndpc.gov.ng/ndp-act-2023/"
          target="_blank"
          rel="noreferrer"
        >
          Nigeria Data Protection Act 2023
        </a>
        <br />
        <a
          className="text-link"
          href="https://supabase.com/privacy"
          target="_blank"
          rel="noreferrer"
        >
          Supabase privacy information
        </a>
      </section>
    </article>
  );
}
