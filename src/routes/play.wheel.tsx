import { createFileRoute, redirect } from "@tanstack/react-router";

// The old Lucky Wheel was retired; its name now belongs to the points game.
export const Route = createFileRoute("/play/wheel")({
  beforeLoad: () => { throw redirect({ to: "/play/points", replace: true }); },
});
