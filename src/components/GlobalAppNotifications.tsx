import ConnectionStatus from "./ConnectionStatus";
import GlobalNotifications from "./GlobalNotifications";
import GlobalLoading from "./GlobalLoading";

export default function GlobalAppNotifications() {
  return (
    <>
      <ConnectionStatus />
      <GlobalLoading />
      <GlobalNotifications />
    </>
  );
}