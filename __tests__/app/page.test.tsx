import { render, screen } from "@testing-library/react";
import TopPage from "@/app/page";

describe("TopPage", () => {
  it("renders three game links", () => {
    render(<TopPage />);
    expect(screen.getByText("酒泥棒")).toBeInTheDocument();
    expect(screen.getByText("ディスティニークイズ")).toBeInTheDocument();
    expect(screen.getByText("ポジティブリターンチャレンジ")).toBeInTheDocument();
  });
});
