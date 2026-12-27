# QR codes

`incantation.qr.encode(data, level)` picks the smallest Model 2 version (1–40)
that fits at the requested correction level. It returns `.None` on overflow.
At Low the limits are 7,089 digits, 4,296 QR alphanumeric characters or
2,953 bytes. Each symbol uses a single segment. Lowercase or non-ASCII
input selects byte mode and preserves the input bytes without an ECI header.

Mask selection follows Segno 1.6.6 with error boosting disabled. It scores
all eight candidates with blank format and version fields and uses the lowest
mask on ties. For compatibility, an aligned terminator is followed by a zero
byte when space permits, before alternating pad bytes.

## Terminal rendering

Use black foreground on a white background with cells twice as tall as
they are wide. Each half block draws two rows. Keep at least four light
modules on every side. Coordinates start at the top left and `dark` returns
false past the right or bottom edge.

```blood
priv fn terminal(code: incantation.qr.Code) -> str {
    let output = ""
    let y: u64 = 0
    while y < code.size + 8 {
        for x: u64 in 0..code.size + 8 {
            let top = x >= 4 && y >= 4 && code.dark(x - 4, y - 4)
            let bottom = x >= 4 && y >= 3 && code.dark(x - 4, y - 3)
            if top { output.push(if bottom { "█" } else { "▀" }) }
            else { output.push(if bottom { "▄" } else { " " }) }
        }
        output.push("\n")
        y += 2
    }
    output
}

pub fn main() needs { std.sys.Stdio } fails { std.sys.IoError } {
    if incantation.qr.encode("HELLO WORLD", .Quartile) is .Some(code) {
        std.sys.Stdio.write_out(terminal(code))?
    }
}
```
