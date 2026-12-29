const zeros = Array.from({length:194},()=>'0').join(',');
const body = (p, extraReturn) => `
    let ${p}mem = [${zeros}]
    let ${p}seed = 1
    let ${p}ii = 0
    while ${p}ii < 184 {
        ${p}mem[${p}ii] = (${p}ii * 7 + 3) % 17 - 8
        ${p}ii = ${p}ii + 1
    }
    let ${p}ep = 0
    while ${p}ep < 60 {
        let ${p}ss = 0
        while ${p}ss < 8 {
            let ${p}mask = sample_mask(${p}ss)
            let ${p}label = sample_label(${p}ss)
            let ${p}hh = 0
            while ${p}hh < 6 {
                let ${p}ha = ${p}mem[150 + ${p}hh]
                let ${p}pp = 0
                while ${p}pp < 25 {
                    ${p}ha = ${p}ha + ${p}mem[${p}pp * 6 + ${p}hh] * bit(${p}mask, ${p}pp)
                    ${p}pp = ${p}pp + 1
                }
                if ${p}ha < 0 { ${p}ha = 0 }
                ${p}mem[184 + ${p}hh] = ${p}ha
                ${p}hh = ${p}hh + 1
            }
            let ${p}cc = 0
            while ${p}cc < 4 {
                let ${p}oa = ${p}mem[180 + ${p}cc]
                let ${p}hh2 = 0
                while ${p}hh2 < 6 {
                    ${p}oa = ${p}oa + ${p}mem[156 + ${p}hh2 * 4 + ${p}cc] * ${p}mem[184 + ${p}hh2] / 64
                    ${p}hh2 = ${p}hh2 + 1
                }
                ${p}mem[190 + ${p}cc] = ${p}oa
                ${p}cc = ${p}cc + 1
            }
            let ${p}e0 = target(${p}label, 0) - ${p}mem[190]
            let ${p}e1 = target(${p}label, 1) - ${p}mem[191]
            let ${p}e2 = target(${p}label, 2) - ${p}mem[192]
            let ${p}e3 = target(${p}label, 3) - ${p}mem[193]
            let ${p}hh3 = 0
            while ${p}hh3 < 6 {
                let ${p}hv = ${p}mem[184 + ${p}hh3]
                ${p}mem[156 + ${p}hh3 * 4] = ${p}mem[156 + ${p}hh3 * 4] + ${p}e0 * ${p}hv / 96
                ${p}mem[157 + ${p}hh3 * 4] = ${p}mem[157 + ${p}hh3 * 4] + ${p}e1 * ${p}hv / 96
                ${p}mem[158 + ${p}hh3 * 4] = ${p}mem[158 + ${p}hh3 * 4] + ${p}e2 * ${p}hv / 96
                ${p}mem[159 + ${p}hh3 * 4] = ${p}mem[159 + ${p}hh3 * 4] + ${p}e3 * ${p}hv / 96
                let ${p}d1 = 0
                if ${p}hv > 0 {
                    ${p}d1 = (${p}e0 * ${p}mem[156 + ${p}hh3 * 4] + ${p}e1 * ${p}mem[157 + ${p}hh3 * 4] + ${p}e2 * ${p}mem[158 + ${p}hh3 * 4] + ${p}e3 * ${p}mem[159 + ${p}hh3 * 4]) / 64
                }
                ${p}mem[150 + ${p}hh3] = ${p}mem[150 + ${p}hh3] + ${p}d1 / 64
                let ${p}pp3 = 0
                while ${p}pp3 < 25 {
                    ${p}mem[${p}pp3 * 6 + ${p}hh3] = ${p}mem[${p}pp3 * 6 + ${p}hh3] + ${p}d1 * bit(${p}mask, ${p}pp3) / 128
                    ${p}pp3 = ${p}pp3 + 1
                }
                ${p}hh3 = ${p}hh3 + 1
            }
            ${p}mem[180] = ${p}mem[180] + ${p}e0 / 64
            ${p}mem[181] = ${p}mem[181] + ${p}e1 / 64
            ${p}mem[182] = ${p}mem[182] + ${p}e2 / 64
            ${p}mem[183] = ${p}mem[183] + ${p}e3 / 64
            ${p}ss = ${p}ss + 1
        }
        ${p}ep = ${p}ep + 1
    }
`;
const evalBlock = (p) => `
    let ${p}correct = 0
    let ${p}ss2 = 0
    while ${p}ss2 < 8 {
        let ${p}mask2 = sample_mask(${p}ss2)
        let ${p}label2 = sample_label(${p}ss2)
        let ${p}hh4 = 0
        while ${p}hh4 < 6 {
            let ${p}ha2 = ${p}mem[150 + ${p}hh4]
            let ${p}pp4 = 0
            while ${p}pp4 < 25 {
                ${p}ha2 = ${p}ha2 + ${p}mem[${p}pp4 * 6 + ${p}hh4] * bit(${p}mask2, ${p}pp4)
                ${p}pp4 = ${p}pp4 + 1
            }
            if ${p}ha2 < 0 { ${p}ha2 = 0 }
            ${p}mem[184 + ${p}hh4] = ${p}ha2
            ${p}hh4 = ${p}hh4 + 1
        }
        let ${p}best = ${p}mem[190]
        let ${p}bestc = 0
        let ${p}cc2 = 0
        while ${p}cc2 < 4 {
            let ${p}oa2 = ${p}mem[180 + ${p}cc2]
            let ${p}hh5 = 0
            while ${p}hh5 < 6 {
                ${p}oa2 = ${p}oa2 + ${p}mem[156 + ${p}hh5 * 4 + ${p}cc2] * ${p}mem[184 + ${p}hh5] / 64
                ${p}hh5 = ${p}hh5 + 1
            }
            ${p}mem[190 + ${p}cc2] = ${p}oa2
            if ${p}oa2 > ${p}best {
                ${p}best = ${p}oa2
                ${p}bestc = ${p}cc2
            }
            ${p}cc2 = ${p}cc2 + 1
        }
        if ${p}bestc == ${p}label2 {
            ${p}correct = ${p}correct + 1
        }
        ${p}ss2 = ${p}ss2 + 1
    }
    return ${p}correct
`;
const src = `// Quantized 2-layer neural network in Neo: training + inference, i32 fixed-point.
// 5x5 pixel input packed into one i32 bitmask -> 6 ReLU hidden units -> 4 classes.
// Scale 64; all weights and activations live in one scratch array per function.
fn bit(m, i) {
    let d = m
    let k = 0
    while k < i {
        d = d / 2
        k = k + 1
    }
    return d % 2
}
fn sample_mask(k) {
    if k == 0 { return 1048575 }
    if k == 1 { return 1048559 }
    if k == 2 { return 10824010 }
    if k == 3 { return 10824012 }
    if k == 4 { return 17043521 }
    if k == 5 { return 17043520 }
    if k == 6 { return 4361348 }
    return 4361350
}
fn sample_label(k) {
    if k < 2 { return 0 }
    if k < 4 { return 1 }
    if k < 6 { return 2 }
    return 3
}
fn target(label, c) {
    if label == c { return 64 }
    return 0
}
fn main() {${body('a_', true)}${evalBlock('a_')}}
fn weight(k) {${body('b_', false)}
    return b_mem[k]
}
`;
process.stdout.write(src);
