import { Bell, Globe, Sparkles } from 'lucide-react';

export function BuyerPreferencesCard({ preferences = {}, onChange }) {
  const language = preferences.language || 'English';
  const emailNotifications = preferences.emailNotifications ?? true;
  const orderUpdates = preferences.orderUpdates ?? true;
  const personalizedRecs = preferences.personalizedRecs ?? true;

  const toggle = (key, current) => {
    onChange?.({ ...preferences, [key]: !current });
  };

  return (
    <section className="space-y-5 rounded-[24px] border border-[#E8E0D4] bg-white p-5 sm:p-6">
      <div className="border-b border-[#F2ECE1] pb-4">
        <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7D5B26]">
          Shopping Experience
        </p>
        <h2 className="mt-0.5 font-display text-2xl font-medium text-[#1E1A16]">
          Preferences
        </h2>
      </div>

      <div className="space-y-4">
        <label className="flex flex-wrap items-center justify-between gap-3">
          <span className="flex items-center gap-3 text-sm">
            <Globe className="h-4 w-4 text-[#1F3B34]" aria-hidden="true" />
            <span>
              <span className="block font-semibold text-[#1E1A16]">Preferred Language</span>
              <span className="block text-xs text-[#7A6F62]">Language for craft browsing (demo)</span>
            </span>
          </span>
          <select
            value={language}
            onChange={(e) => onChange?.({ ...preferences, language: e.target.value })}
            className="min-h-[38px] rounded-full border border-[#DFD5C5] bg-[#FAF7F2] px-4 text-xs font-semibold text-[#1E1A16] focus:border-[#1F3B34] focus:outline-none"
          >
            <option value="English">English</option>
            <option value="ગુજરાતી — Gujarati">ગુજરાતી — Gujarati</option>
            <option value="हिन्दी — Hindi">हिन्दी — Hindi</option>
            <option value="मराठी — Marathi">मराठी — Marathi</option>
          </select>
        </label>

        {[
          {
            key: 'orderUpdates',
            checked: orderUpdates,
            icon: Bell,
            title: 'Order & artisan updates',
            desc: 'Demo alerts when orders move or makers share new drops',
          },
          {
            key: 'emailNotifications',
            checked: emailNotifications,
            icon: Bell,
            title: 'Email digest notifications',
            desc: 'Occasional highlights of curated Indian craft collections',
          },
          {
            key: 'personalizedRecs',
            checked: personalizedRecs,
            icon: Sparkles,
            title: 'Personalized recommendations',
            desc: 'Use your selected craft interests to suggest pieces',
          },
        ].map((row) => {
          const Icon = row.icon;
          return (
            <div key={row.key} className="flex items-center justify-between gap-4 border-t border-[#F2ECE1] pt-3.5">
              <div className="flex items-center gap-3 text-sm">
                <Icon className="h-4 w-4 shrink-0 text-[#7A6F62]" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#1E1A16]">{row.title}</p>
                  <p className="text-xs text-[#7A6F62]">{row.desc}</p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={row.checked}
                onClick={() => toggle(row.key, row.checked)}
                className={`relative h-6 w-11 shrink-0 rounded-full transition-colors cursor-pointer ${
                  row.checked ? 'bg-[#1F3B34]' : 'bg-[#D7CCB9]'
                }`}
              >
                <span
                  className={`block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
                    row.checked ? 'translate-x-5.5' : 'translate-x-0.5'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}
