// Like counter backend.
// Leave `firebase` as null and the like button works for each visitor only (saved in their browser).
// To share one counter between all visitors, create a Firebase project, enable Firestore,
// paste your web app config below and follow the steps in README.md.
window.PORTFOLIO_CONFIG = {
  firebase: null
  // firebase: {
  //   apiKey: "...",
  //   authDomain: "your-project.firebaseapp.com",
  //   projectId: "your-project",
  //   appId: "..."
  // }
};
