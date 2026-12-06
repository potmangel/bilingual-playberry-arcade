import { createFileRoute, redirect } from "@tanstack/react-router";

// The custom wheel maker belonged to the retired Lucky Wheel.
export const Route = createFileRoute("/create/wheel")({
  beforeLoad: () => { throw redirect({ to: "/play/points", replace: true }); },
});
