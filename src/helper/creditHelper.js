// Refresh user profile from backend and update localStorage
export async function refreshUserProfile(request) {
  return new Promise((resolve, reject) => {
    request({
      url: "/mf/auth/get-profile",
      method: "GET",
      onSuccess: (data) => {
        localStorage.setItem("userProfile", JSON.stringify(data?.data));
        resolve(data?.data);
      },
      onError: (error) => {
        reject(error);
      },
    });
  });
}

export function hasEnoughReportCredits(requiredCredits = 1) {
  try {
    const userProfile = JSON.parse(localStorage.getItem("userProfile"));
    const arr = userProfile?.free_credits || [];
    const reportCredit = arr.find((c) => c.type === "report")?.quantity || 0;
    return reportCredit >= requiredCredits;
  } catch (e) {
    return false;
  }
}

export function getCurrentReportCredits() {
  try {
    const userProfile = JSON.parse(localStorage.getItem("userProfile"));
    console.log(userProfile, "local user profile");
    const arr = userProfile?.free_credits || [];
    console.log(
      "report redit credits",
      arr.find((c) => c.type === "report")?.quantity || 0
    );
    return arr.find((c) => c.type === "report")?.quantity || 0;
  } catch (e) {
    return 0;
  }
}
