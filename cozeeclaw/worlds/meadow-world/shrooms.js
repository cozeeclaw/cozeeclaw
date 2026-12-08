/* Fifteen mushrooms, built as soft 3D shapes. window.makeShroom(i, T) returns a THREE.Group standing on y = 0.
   T supplies the materials so they match whatever world they are placed in:
     T.soft(dark, light)                          a plain two-tone material (light on top, dark on the sides)
     T.spot(dark, light, spotDark, spotLight, k)  the same, with soft round patches of a second colour (k scales the patches) */
(function () {
  const capG = new THREE.SphereGeometry(1, 32, 16, 0, 6.2832, 0, Math.PI / 2), ballG = new THREE.SphereGeometry(1, 24, 18), V = (x, y, z) => new THREE.Vector3(x, y, z);
  window.SHROOM_NAMES = ['Twin ember', 'Crackle cap', 'Lilac cups', 'Frost bell', 'Night truffle', 'Lime lean', 'Lemon trio', 'Sunset family', 'Blue speckle', 'Plum puff', 'Dawn cap', 'Violet star', 'Moss stone', 'Cream truffle', 'Lake trio'];
  window.SHROOM_CSS = ['#f2673a', '#e27a66', '#b79ae6', '#9fe0f0', '#6f635d', '#d9e85a', '#fff27c', '#ffb42e', '#8fb0d8', '#c682dc', '#ffd93c', '#b9a2f2', '#a8a060', '#f2e6d2', '#74c6ff'];
  const starShape = (() => { const s = new THREE.Shape(); for (let k = 0; k < 10; k++) { const a = k / 10 * 6.2832 - Math.PI / 2, r = k % 2 ? .6 : 1; k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r); } s.closePath(); return s; })();
  const starG = new THREE.ExtrudeGeometry(starShape, { depth: .12, bevelEnabled: true, bevelThickness: .09, bevelSize: .12, bevelSegments: 4, curveSegments: 2 }), starFlat = new THREE.ShapeGeometry(starShape);

  const deep = (hex, k) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString();
  const cupG = new THREE.LatheGeometry([[.07, -.34], [.16, -.12], [.5, .1], [.92, .3], [1, .4], [.93, .43], [.62, .27], [.3, .16], [0, .12]].map(p => new THREE.Vector2(p[0], p[1])), 32);      // a cup: flared outside, a real hollow bowl inside
  window.makeShroom = (i, T0) => { const T = { soft: (a, b) => T0.soft(deep(a, .62), b), spot: (a, b, sa, sb, k) => T0.spot(deep(a, .62), b, deep(sa, .7), sb, k), crack: (a, b, sa, sb) => (T0.crack || T0.spot)(deep(a, .7), b, deep(sa, .7), sb, 1) };
    const g = new THREE.Group(), put = (m, x, y, z, p = g) => { m.position.set(x, y, z); p.add(m); return m; };
    const mesh = (geo, mat, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.scale.set(sx, sy === undefined ? sx : sy, sz === undefined ? sx : sz); return m; };
    const cream = T.soft('#cdbfae', '#fff6e8'), gill = T.soft('#8a7862', '#e2d2ba');
    /* a stem is a smooth tube that tapers from r0 at the ground to r1 at the top and follows any bend */
    const stem = (pts, r0, r1, mat = cream) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V(p[0], p[1], p[2] || 0))), N = 14, R = 12, geo = new THREE.TubeGeometry(c, N, 1, R, false), pos = geo.attributes.position, ctr = V(), v = V();
      for (let a = 0; a <= N; a++) { c.getPointAt(a / N, ctr); const rad = r0 + (r1 - r0) * (a / N); for (let b = 0; b <= R; b++) { const k = a * (R + 1) + b; v.fromBufferAttribute(pos, k).sub(ctr).multiplyScalar(rad).add(ctr); pos.setXYZ(k, v.x, v.y, v.z); } }
      geo.computeVertexNormals(); g.add(new THREE.Mesh(geo, mat)); const top = pts[pts.length - 1]; return V(top[0], top[1], top[2] || 0); };
    /* a cap is a dome with a paler underside, optionally tilted */
    const cap = (mat, rx, ry, at, tilt = 0, under = gill) => { const c = new THREE.Group(); c.position.copy(at); c.rotation.z = tilt; g.add(c); put(mesh(capG, mat, rx, ry, rx), 0, 0, 0, c); put(mesh(new THREE.CylinderGeometry(1, .55, 1, 28), under, rx * .97, ry * .16, rx * .97), 0, -ry * .07, 0, c); return c; };
    const lobes = (mat, n, R, r, y, x = 0, z = 0) => { for (let k = 0; k < n; k++) { const a = k / n * 6.2832; put(mesh(ballG, mat, r, r * 1.15, r), x + Math.cos(a) * R, y, z + Math.sin(a) * R); } put(mesh(ballG, mat, r * .9), x, y + r * .55, z); put(mesh(ballG, mat, r * .32), x, y + r * 1.45, z); };

    switch (i % 15) {
      case 0: { const s = T.soft('#9a8fa6', '#ece4f0'), c = () => T.spot('#c2331c', '#f2673a', '#ee8a2c', '#ffb850', 1.25);            // two red-orange domes with warm blotches
        cap(c(), .74, .5, stem([[0, 0], [.07, .8], [-.04, 1.5]], .2, .14, s)); cap(c(), .4, .3, stem([[.62, 0, .15], [.66, .45, .15], [.62, .8, .15]], .13, .1, s)); break; }
      case 1: { const gr = T.soft('#55555c', '#9c9ca6'), dk = T.soft('#3a2a26', '#6a4a40');                                               // a rosy cap crazed into irregular patches, shaggy at the hem, on a stout grey stem
        const t = stem([[0, 0], [.02, .45], [0, .95]], .3, .2, gr); cap(T.crack('#d9b09a', '#f0d2bc', '#b8473c', '#e27a66'), .78, .66, V(t.x, t.y - .08, 0), .08, dk);
        for (let k = 0; k < 16; k++) { const a = k / 16 * 6.2832, c = mesh(new THREE.ConeGeometry(.07, .16 + (k % 3) * .05, 5), dk, 1); put(c, Math.cos(a) * .7, t.y - .16, Math.sin(a) * .7); c.rotation.x = Math.PI; } break; }
      case 2: { const li = T.soft('#8a70b6', '#e9dcf8'), wh = T.soft('#cfc6e0', '#ffffff');                                                // a cluster of pale violet cups, hollow, with a white heart
        [[-.35, .9, .46, .2, -.25], [.3, 1.25, .56, -.1, .2], [0, .6, .4, .45, 0], [-.05, 1.55, .42, -.3, -.3]].forEach(([x, h, r, z, tl]) => { const t = stem([[x * .4, 0, z * .4], [x * .8, h * .5, z * .8], [x, h, z]], .11, .09, li), c = new THREE.Group(); c.position.copy(t); c.rotation.z = tl; g.add(c);
          put(mesh(cupG, li, r, r * .8, r), 0, r * .12, 0, c); put(mesh(ballG, wh, r * .4, r * .1, r * .4), 0, r * .24, 0, c); }); break; }
      case 3: { const wh = T.soft('#cdd8d6', '#ffffff'), teal = T.soft('#2f8fb8', '#9fe0f0');                                              // a white bell with a ragged hem and a teal crown, on a thin crooked stem
        const t = stem([[.2, 0], [.04, .5], [.14, 1.0], [0, 1.45]], .075, .06, wh); put(mesh(new THREE.CylinderGeometry(.12, .16, .08, 12), wh, 1), .1, .8, 0);
        put(mesh(new THREE.CylinderGeometry(.1, .62, .95, 24), wh, 1), t.x, t.y + .42, 0); put(mesh(new THREE.CylinderGeometry(.045, .47, .68, 24), teal, 1.03), t.x, t.y + .575, 0); put(mesh(ballG, teal, .11), t.x, t.y + .9, 0);
        for (let k = 0; k < 11; k++) { const a = k / 11 * 6.2832, c = mesh(new THREE.ConeGeometry(.1, .2 + (k % 3) * .07, 5), wh, 1); put(c, t.x + Math.cos(a) * .55, t.y - .12, Math.sin(a) * .55); c.rotation.x = Math.PI; } break; }
      case 4: lobes(T.soft('#27211f', '#6f635d'), 6, .26, .3, .34); g.scale.setScalar(1.25); break;                                        // a small dark truffle
      case 5: cap(T.soft('#86b02a', '#eef060'), .8, .5, stem([[.4, 0], [.26, .7], [-.02, 1.35]], .21, .16), .35); break;                 // a lime cap leaning on a bent stem
      case 6: { const y = T.soft('#cfae16', '#fff27c'), ys = T.soft('#c2a116', '#f4e262');                                                 // three lemon-yellow ones
        cap(y, .44, .4, stem([[-.25, 0], [-.45, .55], [-.42, 1.05]], .12, .1, ys)); cap(y, .6, .46, stem([[.1, 0], [.28, .8], [.22, 1.6]], .14, .11, ys), -.15); put(mesh(ballG, y, .36, .34, .36), .34, stem([[.2, 0, .3], [.34, .35, .42]], .12, .1, ys).y + .3, .42); break; }
      case 7: { const o = T.soft('#c22e18', '#ffb42e'), os = T.soft('#c2551a', '#f4a03c');                                                 // a family of orange domes
        cap(o, .64, .56, stem([[-.1, 0], [-.34, .8], [-.3, 1.5]], .16, .13, os)); cap(o, .52, .44, stem([[.15, 0], [.44, .6], [.42, 1.15]], .14, .12, os), -.12); cap(o, .36, .32, stem([[0, 0, .3], [.02, .4, .48], [0, .72, .5]], .11, .09, os)); break; }
      case 8: { const s = T.soft('#9a8fa6', '#ece4f0'), c = () => T.spot('#8fb0d8', '#f4f1b8', '#2a48a2', '#5c82e2', 1.0);                // pale blue, with deep blue spots
        cap(c(), .72, .56, stem([[0, 0], [-.08, .7], [0, 1.4]], .17, .13, s)); cap(c(), .38, .32, stem([[.6, 0, .12], [.66, .4, .12], [.62, .72, .12]], .12, .1, s)); break; }
      case 9: cap(T.spot('#75389f', '#c682dc', '#ee8a2c', '#ffc650', .72), .64, .34, stem([[0, 0], [0, .45], [0, 1.2]], .5, .2), -.28); break;      // a fat cream stem under a purple cap dotted with orange
      case 10: { const c = cap(T.soft('#e0432a', '#ffd93c'), .88, .42, stem([[.05, 0], [-.06, .7], [0, 1.45]], .16, .12, T.soft('#66479a', '#ccaaea'))); put(mesh(ballG, T.soft('#f0a52e', '#ffe566'), .3, .2, .3), 0, .33, 0, c); break; }   // a wide sunrise cap on a purple stem
      case 11: { const p = T.soft('#6a53ad', '#d0bcf5'), ps = T.soft('#7a66b8', '#e6dcf8'), wh = T.soft('#e6e0f2', '#ffffff');             // soft violet stars with a white star at the heart
        [[.05, 1.15, .62, -.5, -.2], [-.15, .5, .46, -.2, .5]].forEach(([x, h, r, tx, z]) => { const t = stem([[x + .3, 0, z], [x + .42, h * .5, z], [x, h, z]], .15, .11, ps), c = new THREE.Group(); c.position.copy(t); c.rotation.set(-Math.PI / 2 + tx + .5, 0, .3); g.add(c);
          put(mesh(starG, p, r), 0, 0, 0, c); put(mesh(starFlat, wh, r * .2), 0, 0, r * .215, c); }); break; }
      case 12: cap(T.spot('#57532a', '#a8a060', '#34341a', '#5a5830', 1.15), .82, .44, stem([[0, 0], [0, .8]], .27, .22)); break;        // a low olive cap with darker mottling
      case 13: { const c = T.soft('#b4a691', '#fff6e8'); lobes(c, 7, .34, .36, .4); lobes(c, 5, .16, .19, .22, -.72, .2); break; }       // a big cream truffle with a little one beside it
      default: { const b = T.soft('#1c58a2', '#74c6ff'), bs = T.soft('#27489a', '#86acec');                                                // three glossy blue ones
        cap(b, .62, .5, stem([[.1, 0], [.34, .9], [.26, 1.7]], .13, .1, bs), -.1); cap(b, .5, .46, stem([[-.1, 0], [-.46, .5], [-.42, 1.0]], .12, .1, bs), .12); cap(b, .34, .32, stem([[.15, 0, .3], [.34, .3, .42], [.32, .52, .42]], .1, .09, bs)); }
    }
    return g;
  };
})();
