import { render, screen } from "@testing-library/react";
import { ImageResponse } from "next/og";
import type { ReactElement } from "react";
import Image, { alt, contentType, size } from "#app/opengraph-image.tsx";

jest.mock("next/og", () => ({ ImageResponse: jest.fn() }));

const SITE_TITLE = "Cyrillic Character Detector";
const CYRILLIC_A = String.fromCodePoint(0x0430);

function readGeneratedImage() {
  Image();
  const [element, options] = jest.mocked(ImageResponse).mock.calls[0];
  return { element: element as ReactElement, options };
}

describe("opengraph image", () => {
  it("should use the standard 1200 by 630 PNG share-card format", () => {
    expect(size).toEqual({ width: 1200, height: 630 });
    expect(contentType).toBe("image/png");
  });

  it("should describe the image for people who cannot see it", () => {
    expect(alt).toContain(SITE_TITLE);
  });

  it("should render the image with the declared size", () => {
    const { options } = readGeneratedImage();

    expect(options).toMatchObject(size);
  });

  it("should show the site title and a lookalike example next to its real address", () => {
    const { element } = readGeneratedImage();

    render(element);

    expect(screen.getByText(SITE_TITLE)).toBeInTheDocument();
    expect(screen.getByText("apple.com")).toBeInTheDocument();
    expect(screen.getByText(`${CYRILLIC_A}pple.com`)).toBeInTheDocument();
  });
});
