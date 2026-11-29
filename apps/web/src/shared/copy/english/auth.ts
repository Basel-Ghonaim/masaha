/** Google's token was not confirmed, or the request carried none it could read. */
const GOOGLE_NOT_CONFIRMED =
  'Google couldn’t confirm your account. Try again, or use your email and password.';

/**
 * Signing in, registering and recovering a password: the pages, their forms, and what the forms say
 * about a field.
 */
export const AUTH = {
  fields: {
    name: 'Name',
    email: 'Email',
    /** An example address, shown in the empty email field. */
    emailExample: 'name@example.com',
    password: 'Password',
  },
  /** Between Google's button and the email form. */
  or: 'or',
  /** Signing in with Google: its failures, and the toast once it links an existing account. */
  google: {
    failed: 'Couldn’t continue with Google',
    /** Google's own line for a failure, where the general one says less. */
    lines: {
      GOOGLE_TOKEN_INVALID: GOOGLE_NOT_CONFIRMED,
      GOOGLE_LINK_NOT_ALLOWED:
        'An account with this email already exists. Sign in with its password; if you don’t know it, reset it under “Forgot password”, or ask whoever created your account.',
      service_unavailable:
        'Google sign-in isn’t available right now. Use your email and password, or try again later.',
      validation: GOOGLE_NOT_CONFIRMED,
    },
    scriptFailed: 'Google sign-in couldn’t load. Check your connection, then reload the page.',
    linkedTitle: 'We linked your Google account to your account',
    linkedDescription:
      'Your account’s password was removed and you were signed out on other devices. To set a new password, use “Forgot password”.',
  },
  /** The forms' own words for a field's error code, where they know the rule behind it. */
  fieldErrors: {
    name: {
      too_short: 'Enter your name',
    },
    email: {
      invalid_format: 'Check the email address, for example \u2066name@example.com\u2069',
    },
    /** At sign-in the password is only required: the policy applies to a new one. */
    currentPassword: {
      too_short: 'Enter your password',
    },
    newPassword: {
      too_short: 'The password doesn’t meet the rules below',
      invalid_format: 'The password doesn’t meet the rules below',
    },
  },
  signIn: {
    title: 'Sign in',
    description:
      'Sign in to save your favourite spaces and follow your reports, or to run your space.',
    submit: 'Sign in',
    failed: 'Couldn’t sign in',
    forgotPassword: 'Forgot password?',
    noAccount: 'No account?',
    /** Before the switch to register, at the sign-in's foot. */
    newHere: 'New to Masaha?',
    createAccount: 'Create account',
    /** The toast once signed in with a password; a held action's own toast takes its place. */
    welcomeBack: 'Welcome back',
  },
  /** The sign-in and register cards' way back: to the space or page `next` names, else home. */
  wayBack: {
    toSpace: ({ space }: { space: string }) => `Back to ${space}`,
    previous: 'Back to the previous page',
    home: 'Back to home',
  },
  register: {
    title: 'Create account',
    description: 'Save your favourite spaces and follow the reports you send.',
    submit: 'Create account',
    failed: 'Couldn’t create the account',
    haveAccount: 'Have an account?',
    signIn: 'Sign in',
    /** Under the email field when the address already has an account. */
    signInInstead: 'Sign in with this email',
    /** The line under the form: its words, then its link to the privacy policy. */
    privacy: { read: 'Read the', link: 'privacy policy' },
    ownerNote: 'Run a coworking space? Space owner accounts are created by the Masaha team.',
    /** The toast once the account is created, with its name. */
    welcome: ({ name }: { name: string }) => `Welcome ${name}, your account is ready`,
  },
  /** The forgotten password: asking for a reset link, and the link sent. */
  forgotPassword: {
    title: 'Forgot password',
    description:
      'Enter the email you signed up with, and we’ll send it a link to set a new password.',
    submit: 'Send reset link',
    failed: 'Couldn’t send the link',
    sentTitle: 'Check your email',
    sentMessage:
      'If this email is registered with us, you’ll get a message with a link to set a new password. The link is valid for one hour. Check your spam folder.',
    /** The masked email the link was asked for. */
    sentTo: ({ email }: { email: string }) => `Sent to ${email}`,
    resend: 'Resend',
    /** The wait before another link may be asked for, as a clock. */
    resendIn: ({ wait }: { wait: string }) => `Resend in ${wait}`,
    resendFailed: 'Couldn’t resend the link',
    /** Once no other link may be asked for, or to ask for a new one instead of an open link. */
    enterEmailAgain: 'Enter your email again',
    /** Under the resend, on the link sent: the empty form again, for another address. */
    useAnotherEmail: 'Use another email',
    /** A link was checked in this browser; the email is the account's, masked. */
    linkOpenTitle: 'You’ve opened a reset link',
    linkOpenDescription: ({ email }: { email: string }) =>
      `For ${email}. Set your new password, or ask for a new link.`,
    continue: 'Set a new password',
    noEmailAccess: 'Can’t access your email?',
    contactUs: 'Contact us',
    backToSignIn: 'Back to sign in',
  },
  /** The reset link: the new password, the link no longer valid, and the password set. */
  /** A signed-in account's first password, by email (screen 9): the link to set one. */
  setPassword: {
    send: 'Send a link to set a password',
    failed: 'Couldn’t send the link',
    sent: 'We sent a link to set your password to your email. The link is valid for one hour. Check your spam folder.',
  },
  resetPassword: {
    title: 'Set a new password',
    /** The account's masked email, under the title. */
    forAccount: ({ email }: { email: string }) => `For ${email}`,
    newPassword: 'New password',
    submit: 'Save password',
    failed: 'Couldn’t save the password',
    /** The link's check was answered without a verdict on the link, such as too many attempts. */
    checkFailedTitle: 'Couldn’t check the link',
    reopenLink: 'Open the link in your email again.',
    invalidTitle: 'The link has expired or was already used',
    invalidDescription: 'Reset links are valid for one hour and can be used once.',
    requestNewLink: 'Request a new link',
    doneTitle: 'Your password was changed, and you were signed out on all devices',
    doneDescription: 'Sign in with your new password.',
    signIn: 'Sign in',
    /** In the form, while a guest's action is held in this browser: where signing in returns. */
    returnNote: {
      favorite: ({ space }: { space: string }) =>
        `After saving, sign in here and we take you back to ${space} to finish saving it to your favourites.`,
      report: ({ space }: { space: string }) =>
        `After saving, sign in here and we take you back to ${space} to finish your report.`,
    },
    /** Once the password is set, while a guest's action is held: the sign-in's line. */
    doneReturn: {
      favorite: ({ space }: { space: string }) =>
        `Sign in with your new password, and we take you back to ${space} to finish saving it.`,
      report: ({ space }: { space: string }) =>
        `Sign in with your new password, and we take you back to ${space} to finish your report.`,
    },
  },
} as const;
