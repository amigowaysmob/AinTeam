import { fetchData } from "../../src/components/api/Api";
import { COLORS } from "./colors";

export async function loadTheme() {
  console.log("THEME: loadTheme started");
  try {
    const call = fetchData("app-employee-color-theme", "POST", {});
    const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 3000));
    const res = await Promise.race([call, timeout]);

    console.log("THEME RESPONSE:", JSON.stringify(res)); // always prints now

    if (res?.text === "Success" && res?.data) {
      Object.keys(COLORS).forEach((key) => {
        if (res.data[key]) COLORS[key] = res.data[key];
      });
      console.log("THEME: applied, primary is now", COLORS.primary);
    } else {
      console.log("THEME: not applied (timeout or failed response)");
    }
  } catch (e) {
    console.log("THEME: error", e);
  }
}