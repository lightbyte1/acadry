import { Fragment } from "react";
import GoogleOauthButton from "./GoogleOauthButton";

export default function OauthProviders() {
  const authProviders = [
    {
      name: "Google",
      component: <GoogleOauthButton />,
    },
    // {
    //   name: "Apple",
    //   component: <AppleOauthButton />,
    // },
    // {
    //   name: "Phone",
    //   component: <PhoneOauthButton />,
    // },
  ];

  return (
    <div className="flex w-full flex-col gap-2">
      {authProviders.map((provider) => (
        <Fragment key={provider.name}>{provider.component}</Fragment>
      ))}
    </div>
  );
}
