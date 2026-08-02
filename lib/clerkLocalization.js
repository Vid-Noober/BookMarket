/* ==========================================================
   clerkLocalization.js — Khmer translations for Clerk's own
   <SignIn/> / <SignUp/> widget text.

   Clerk's UI strings are NOT covered by next-intl/messages/*.json —
   that dictionary only translates this app's own pages. Clerk ships
   its own separate localization system (the `localization` prop),
   and Khmer isn't one of the languages @clerk/localizations bundles
   out of the box, so this is a hand-written object matching Clerk's
   expected key names. Any key not listed here just silently falls
   back to Clerk's default English — nothing breaks if a key is
   missing or slightly off.
   ========================================================== */
export const kmKH = {
  locale: 'km-KH',
  socialButtonsBlockButton: '{{provider|titleize}} ជាមួយ',
  dividerText: 'ឬ',
  formFieldLabel__emailAddress: 'អាសយដ្ឋានអ៊ីមែល',
  formFieldInputPlaceholder__emailAddress: 'បញ្ចូលអាសយដ្ឋានអ៊ីមែលរបស់អ្នក',
  formFieldLabel__password: 'ពាក្យសម្ងាត់',
  formFieldInputPlaceholder__password: 'បញ្ចូលពាក្យសម្ងាត់របស់អ្នក',
  formFieldLabel__confirmPassword: 'បញ្ជាក់ពាក្យសម្ងាត់',
  formFieldLabel__firstName: 'នាមខ្លួន',
  formFieldLabel__lastName: 'នាមត្រកូល',
  formButtonPrimary: 'បន្ត',
  footerActionLink__useAnotherMethod: 'ប្រើវិធីផ្សេងទៀត',
  formFieldAction__forgotPassword: 'ភ្លេចពាក្យសម្ងាត់?',

  signIn: {
    start: {
      title: 'ចូលគណនី {{applicationName}}',
      subtitle: 'សូមស្វាគមន៍ការត្រឡប់មកវិញ! សូមចូលគណនីដើម្បីបន្ត',
      actionText: 'មិនទាន់មានគណនីមែនទេ?',
      actionLink: 'បង្កើតគណនី',
    },
    password: {
      title: 'បញ្ចូលពាក្យសម្ងាត់របស់អ្នក',
      subtitle: 'សូមបញ្ចូលពាក្យសម្ងាត់ដែលភ្ជាប់ជាមួយគណនីរបស់អ្នក',
      actionLink: 'ប្រើវិធីផ្សេងទៀត',
    },
    emailCode: {
      title: 'ពិនិត្យអ៊ីមែលរបស់អ្នក',
      subtitle: 'ដើម្បីបន្តទៅកាន់ {{applicationName}}',
      formTitle: 'លេខកូដផ្ទៀងផ្ទាត់',
      formSubtitle: 'បញ្ចូលលេខកូដដែលបានផ្ញើទៅអ៊ីមែលរបស់អ្នក',
      resendButton: 'មិនទទួលបានលេខកូដមែនទេ? ផ្ញើម្ដងទៀត',
    },
  },

  signUp: {
    start: {
      title: 'បង្កើតគណនីរបស់អ្នក',
      subtitle: 'សូមស្វាគមន៍! សូមបំពេញព័ត៌មានដើម្បីចាប់ផ្តើម',
      actionText: 'មានគណនីរួចហើយ?',
      actionLink: 'ចូលគណនី',
    },
    emailCode: {
      title: 'ផ្ទៀងផ្ទាត់អ៊ីមែលរបស់អ្នក',
      subtitle: 'បញ្ចូលលេខកូដផ្ទៀងផ្ទាត់ដែលបានផ្ញើទៅអាសយដ្ឋានអ៊ីមែលរបស់អ្នក',
      formTitle: 'លេខកូដផ្ទៀងផ្ទាត់',
      formSubtitle: 'បញ្ចូលលេខកូដដែលបានផ្ញើទៅអ៊ីមែលរបស់អ្នក',
      resendButton: 'មិនទទួលបានលេខកូដមែនទេ? ផ្ញើម្ដងទៀត',
    },
    continue: {
      title: 'បំពេញព័ត៌មានឲ្យបានគ្រប់',
      subtitle: 'សូមបំពេញព័ត៌មានដែលនៅខ្វះ ដើម្បីបន្ត',
      actionText: 'មានគណនីរួចហើយ?',
      actionLink: 'ចូលគណនី',
    },
  },

  userButton: {
    action__signOut: 'ចាកចេញ',
    action__manageAccount: 'គ្រប់គ្រងគណនី',
  },
};
