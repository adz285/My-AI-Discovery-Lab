// Service IDs also identify the photo sets and shareable links.
// The last field identifies the corresponding option on the original quote form.
const services = {
  'vehicle-body-shop': ['Vehicle body shop', null, `
    <p>From a minor bumper scuff to a replacement panel or heavy impact damage, our body shop handles collision repairs, frame and bodywork, refinishing and SMART (Small to Medium Area Repair Technology) repairs.</p>
    <p>We work with private motorists and corporate fleets. Drop in for a <strong>free estimate while you wait</strong>. No appointment needed.</p>`, 16],
  'alloy-wheel-refurbishment': ['Alloy wheel refurbishment', 'vehicle-body-shop', `
    <p>Kerb damage, scratches and general wear can expose your wheels to corrosion, especially over winter. Repairing a scuff promptly can save the cost of a replacement wheel.</p>
    <p>Depending on the damage and finish, we sand or machine the area and apply specialist alloy filler where needed. We prime the wheel, spray the matching silver finish and apply one or two coats of clear lacquer. Baking gives the finish its hardness.</p>
    <p>Most finishes, including special silvers, can be repaired. A typical refurbishment takes 1½ to 2 hours.</p>
    <table><thead><tr><th>Wheel size</th><th>Guide price</th></tr></thead>
    <tbody><tr><td>Up to 17 inches</td><td>From £45</td></tr><tr><td>18–19 inches</td><td>From £65</td></tr><tr><td>20 inches or above</td><td><a href="tel:+441618726160">Call us</a></td></tr></tbody></table>`, 0],
  'paintless-dent-removal': ['Paintless dent removal', 'vehicle-body-shop', `
    <p>Small dents from hailstones, shopping trolleys or even golf balls can often be removed without painting. If the paint is intact, our technician gently massages the panel back to its original shape.</p>
    <p>Paintless dent removal (PDR) preserves the factory finish without filler, sanding or spraying. Depending on size and complexity, a dent can take 5 to 45 minutes to remove.</p>`, 2],
  'stone-chip-repair': ['Car body stone chip repairs', 'vehicle-body-shop', `
    <p>The front bumper, spoiler, headlight surrounds, wheel arches and sills are especially prone to stone chips, even on cars that rarely travel on motorways.</p>
    <p>A brush touch-up can cover minor damage and help prevent rust. For more extensive chips and scuffs, a SMART repair involves rubbing down the area, priming and repainting it with a colour-matched finish.</p>`, 3],
  'scuffs-scratches-bumper-repairs': ['Scuffs, scratches & bumper repairs', 'vehicle-body-shop', `
    <p>A scuff can affect your car’s resale value. SMART repairs can restore a damaged bumper in a few hours and often cost less than replacing it.</p>
    <p>On wheel arches, wings, door mouldings and mirror housings we rub down the damage, prime it and blend matching paint into the surrounding area. We apply a fast-curing lacquer and polish the panel to hide the repair.</p>
    <p>For textured or colour-coded plastic bumpers, we sand or fill the damaged area, apply primer and restore the original finish or paint colour.</p>`, 4],
  'servicing-repairs': ['Servicing & repairs', null, `
    <p>Our qualified, experienced mechanics service cars of all makes and sizes for domestic and commercial customers. We use genuine or original equipment manufacturer (OEM) parts and follow manufacturer schedules.</p>
    <p>Our original price comparison advertised savings of up to 50% against dealer servicing and repair costs. Ask us for a current quote for your car.</p>
    <p>Free collection and delivery is available from home or work in the Trafford Park area.</p>`, 10],
  'block-exemption': ['Servicing & block exemption', 'servicing-repairs', `
    <p>Our original guide described the changes introduced by European block exemption rules in 2003, which gave owners more choice over where to have a car serviced during its warranty period.</p>
    <p>Our qualified technicians follow the manufacturer’s schedule, fit parts that meet the required specifications and maintain the service history. These records help when making a warranty claim or selling your car.</p>
    <p>Check the terms of your vehicle’s warranty before booking. Ask about free collection and delivery from your home or workplace.</p>`, 10],
  'clutch-repairs-replacement': ['Clutch repairs & replacement', 'servicing-repairs', `
    <p>Our technicians fit new clutches from leading manufacturers. Replacement can involve removing engine and gearbox components, so we check for other causes first.</p>
    <ul><li><strong>Slip</strong> happens when the engine revs rise without a matching increase in speed. Oil or wear on the friction plate can cause a partial or total loss of drive.</li>
    <li><strong>Drag</strong> makes first and reverse gears hard to engage. Possible causes include cable adjustment or a centre plate catching on the splines.</li>
    <li><strong>Judder</strong> when moving off can indicate a warped friction plate or damaged engine or gearbox mounts.</li></ul>`, 11],
  'mot': ['MOT', 'servicing-repairs', `
    <p>Our listed MOT test price is <strong>£45</strong>, including free collection and drop-off at your home or workplace in and around Trafford Park. Ask about combining your test with a service.</p>
    <p>The inspection covers the interior, exterior, engine bay and underside of the car. The diagram shows the areas checked.</p>
    <p>For current rules on annual testing, early renewals, exemptions and driving without a certificate, see the <a href="https://www.gov.uk/getting-an-mot" target="_blank" rel="noopener">GOV.UK MOT guide</a>.</p>`, 13],
  'diagnostics-service': ['Diagnostics service', 'servicing-repairs', `
    <p>An amber ECU or engine management light can be worrying. We use engine diagnostic equipment to trace the fault before discussing repairs and labour costs with you.</p>
    <p>Our original service guide estimated coverage of 98% of engine management faults across vehicle makes and ages. Call to check your particular model.</p>`, 14],
  'timing-cam-belt-service': ['Timing cambelt service', 'servicing-repairs', `
    <p>The cambelt, or timing belt, links the camshaft to the crankshaft. On some vehicles it also drives the water pump. Rubber deteriorates over time and a broken belt can cause serious engine damage.</p>
    <p>Replacement schedules depend on the make and model. The original guide gave 4–5 years or 40,000–60,000 miles as examples, whichever came first. Check your manufacturer’s schedule for your vehicle’s actual interval.</p>`, 15],
  'valeting-service': ['Valeting service', null, `
    <p>From a Mini to a Rolls-Royce, our fully insured team offers valeting to private and business customers using professional equipment and products.</p>
    <p>Choose a mini or full valet, or ask about specialist interior cleaning, buffing and polishing. <strong>Free collection and delivery</strong> is available in Trafford Park, Manchester.</p>`, 6],
  'mini-valet': ['Mini valet', 'valeting-service', `
    <p>For new cars and regularly valeted vehicles.</p>
    <ul><li>Wash, wax and leather dry the exterior</li><li>Vacuum the interior</li><li>Wipe the dashboard and vinyls</li><li>Clean and dress wheels and tyres</li><li>Clean exterior windows</li><li>Add an air freshener</li></ul>
    <table><thead><tr><th>Vehicle</th><th>Guide price</th></tr></thead><tbody><tr><td>Ford Ka, Clio or similar</td><td>From £9.95</td></tr><tr><td>Mondeo, Audi A4 or similar</td><td>From £14.95</td></tr><tr><td>4×4</td><td>From £19.95</td></tr><tr><td>Minibus</td><td>From £29.95</td></tr></tbody></table>`, 6],
  'full-valet': ['Full valet', 'valeting-service', `
    <p>A comprehensive clean inside and out.</p>
    <ul><li>Apply traffic film remover to the wheels and lower body, then power wash</li><li>Wash, wax, rinse and leather dry</li><li>Clean door shuts and dress exterior vinyls and rubber</li><li>Clean and polish windows and mirrors</li><li>Vacuum the carpets, seats and boot</li><li>Shampoo upholstery and carpets, treating leather where fitted</li><li>Clean and dress the dashboard, fascia and rubber mats</li><li>Deodorise the interior</li></ul>
    <table><thead><tr><th>Vehicle</th><th>Guide price</th></tr></thead><tbody><tr><td>Clio, Ford Ka or similar</td><td>From £45</td></tr><tr><td>Executive car or 4×4</td><td>From £60</td></tr><tr><td>Minibus</td><td>From £90</td></tr></tbody></table>`, 7],
  'buffing-polishing-service': ['Buffing & polishing', 'valeting-service', `
    <p>Paint that looks hazy in daylight or shows fine scratches and swirl marks in the sun can benefit from a professional polish.</p>
    <p>Polishing removes light scratches, swirls and oxidation to restore shine. The wrong product or technique can damage paintwork. We use professional polishing machines and products for all makes of car.</p><p>Prices start from <strong>£60</strong>.</p>`, 8],
  'interior-valet': ['Interior valet', 'valeting-service', `
    <p>Designed to tackle stains and odours.</p>
    <ul><li>Vacuum the boot, seats and carpets</li><li>Shampoo upholstery and carpets</li><li>Treat leather upholstery where fitted</li><li>Clean and dress interior vinyls</li><li>Clean and polish interior glass</li><li>Deodorise the interior</li></ul>
    <table><thead><tr><th>Vehicle</th><th>Guide price</th></tr></thead><tbody><tr><td>Car</td><td>From £35</td></tr><tr><td>4×4</td><td>From £50</td></tr><tr><td>Minibus</td><td>From £80</td></tr></tbody></table>`, 9],
  'cars-for-sale': ['Used cars for sale', null, `
    <p>We HPI check all vehicles for sale for theft, insurance write-offs, outstanding finance and mileage discrepancies.</p>
    <p>We welcome part exchange on selected cars and will consider any vehicle. Sunday viewings are by appointment.</p>
    <img src="/hiautoservices/images/logo-hpi.jpg" width="55" height="50" alt="HPI">
    <h2>Deals of the week</h2><p>There are no cars listed at the moment. Contact us for current stock or to arrange a viewing.</p>`],
  'special-offers': ['Special offers', null, `
    <h2>June 2010 archive</h2><p>These offers were published in June 2010. Please call to check current offers before booking.</p>
    <ul><li>Free mini valet with any body repairs or major service</li><li>Free full valet with all insurance repairs</li><li>Up to £150 off insurance excess payments</li><li>MOT test for £39.99 with any major service</li></ul>`]
};
