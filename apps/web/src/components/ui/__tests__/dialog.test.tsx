import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect } from "vitest";

import { Button } from "../button";
import { Dialog, DialogTrigger, DialogContent, DialogClose } from "../dialog";

describe("Dialog", () => {
  it("opens and closes", async () => {
    const user = userEvent.setup();

    render(
      <Dialog>
        <DialogTrigger>
          <Button>Open</Button>
        </DialogTrigger>
        <DialogContent title="My Dialog">
          <p>Dialog body</p>
          <DialogClose>
            <Button variant="outline">Close</Button>
          </DialogClose>
        </DialogContent>
      </Dialog>,
    );

    expect(screen.queryByText("My Dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Open" }));
    expect(screen.getByText("My Dialog")).toBeInTheDocument();
  });
});
