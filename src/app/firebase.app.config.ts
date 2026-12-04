/** Firebase Hosting supplies this site's public web config, including its existing measurement ID. */
export async function startHostedAnalytics(): Promise<void> {
  if (!['suhaasbadada.web.app', 'suhaasbadada.firebaseapp.com'].includes(location.hostname)) return;
  try {
    const response = await fetch('/__/firebase/init.json');
    if (!response.ok) return;
    const config = await response.json();
    if (config.projectId !== 'suhaasbadada') return;
    const [{ initializeApp }, { getAnalytics, isSupported }] = await Promise.all([
      import('firebase/app'),
      import('firebase/analytics'),
    ]);
    if (await isSupported()) getAnalytics(initializeApp(config));
  } catch {
    /* Browsing the site does not depend on analytics. */
  }
}
