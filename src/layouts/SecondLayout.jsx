import SecondHeader from "../components/SecondHeader";
import { Outlet } from "react-router-dom";

function SecondLayout() {
  return (
    <>
      <SecondHeader />
      <Outlet />
    </>
  );
}

export default SecondLayout;