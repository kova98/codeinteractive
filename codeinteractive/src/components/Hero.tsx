import { Button } from "./ui/button";
// import { buttonVariants } from "./ui/button";
// import { HeroCards } from "./HeroCards";
// import { GitHubLogoIcon } from "@radix-ui/react-icons";

export const Hero = () => {
  return (
      <section className="container flex flex-col justify-center items-center min-h-screen py-20 md:py-32 gap-10">
        <div className="text-center space-y-6">
          <main className="text-5xl md:text-6xl font-bold">
            <h1 className="inline">
            <span className="inline bg-gradient-to-r from-[#F596D3] to-[#D247BF] text-transparent bg-clip-text">
              Interactive
            </span>{" "}
              .NET tutorials
            </h1>
          </main>

          <p className="text-xl text-muted-foreground md:w-10/12 mx-auto">
            Learn .NET the easy way with hands-on interactive tutorials right in your browser. No setup required.
          </p>

          <div className="space-y-4 md:space-y-0 md:space-x-4">
            <Button className="w-full md:w-1/3 mx-auto">Get Started</Button>
          </div>
        </div>

        <div className="w-full flex justify-center z-10">
          demo goes here
        </div>

        {/*<div className="shadow"></div>*/}
      </section>
  );
};
