import { useState } from "react";

export default function useModal(defaultOpen = false) {
  const [open, setOpen] = useState(defaultOpen);
  const show = () => setOpen(true);
  const hide = () => setOpen(false);
  return { open, show, hide };
}
