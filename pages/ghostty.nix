{ fetchurl }:
let
  revision = "9bc6368c499c60d5c1f307ad6afacb800ba555a2";
  base = "https://raw.githubusercontent.com/pmarreck/xattr_stream/${revision}/web/shared/ghostty/v1";
in
{
  renderer = fetchurl {
    url = "${base}/ghostty.mjs";
    hash = "sha256-4sC0jIh7OLUTU6kNE2cW43DKs7nJf4/pnHjfZ3X5mZI=";
  };
  frames = fetchurl {
    url = "${base}/frames.mjs";
    hash = "sha256-aIaC/F1UfAqbbsEfs9tyN+wVppqRdd6cUPbwopE0Ick=";
  };
  rendererCheck = fetchurl {
    url = "${base}/renderer-check.mjs";
    hash = "sha256-VTvg0TzjEjCL4CJZ9m3s5yh2IRkfZhgj972G3AmzjqM=";
  };
  source = fetchurl {
    url = "${base}/LineEditor.elm";
    hash = "sha256-+H6eCpHD1NW6vtiRHkPFMDZdXzPGyyDT5eCYjaQPxmc=";
  };
  license = fetchurl {
    url = "${base}/LICENSE";
    hash = "sha256-Iz258IS7MCPDDBtGWsLOo6GMHKr2vEVcyrMWx/IxYnY=";
  };
}
