const Listing=require("../models/listing")

module.exports.index=async (req,res)=>{     
    const allListings= await Listing.find({});
    res.render("listings/index.ejs", {allListings});
}

module.exports.renderNewForm=(req,res)=>{
    res.render("listings/new.ejs");
}

module.exports.showListing= async (req,res)=>{
    let {id}= req.params;
    const listing=await Listing.findById(id.trim())
    .populate({
        path: "reviews",
        populate: {
            path:"author",
        },
    })
    .populate("owner");
    if(!listing){
        req.flash("error", "Listing you are requested does not exist!");
        res.redirect("/listings");
    }
    console.log(listing);
    res.render("listings/show.ejs", {listing});

}

module.exports.createListing=async (req,res,next)=>{
    let url=req.file.path;
    let filename=req.file.filename;

    const newListing=new Listing(req.body.listing);
    newListing.owner=req.user._id;

    newListing.image= {url , filename};

    await newListing.save();
    req.flash("success", "New Listing Created!");
    res.redirect("/listings");
}

module.exports.editListing=async (req,res)=>{
    let {id}= req.params;
    const listing=await Listing.findById(id.trim());
    res.render("listings/edit.ejs", {listing});
}

module.exports.updateListing = async (req, res) => {
    let { id } = req.params;
    let listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing });

    // If new image file was uploaded via Cloudinary
    if (req.file) {
        listing.image = {
            url: req.file.path,
            filename: req.file.filename
        };
    } 
    // If user manually edited the image URL in the form (fallback option)
    else if (req.body.listing.image?.url) {
        listing.image = {
            url: req.body.listing.image.url,
            filename: req.body.listing.image.filename || listing.image.filename
        };
    }

    // Update other listing fields manually
    listing.title = req.body.listing.title;
    listing.description = req.body.listing.description;
    listing.price = req.body.listing.price;
    listing.country = req.body.listing.country;
    listing.location = req.body.listing.location;

    await listing.save();
    req.flash("success", "Listing Updated!");
    res.redirect(`/listings/${id}`);
};



module.exports.deleteListing=async (req,res)=>{
    let {id}= req.params;
    let deetedListing=await Listing.findByIdAndDelete(id);
    console.log(deetedListing);
    req.flash("success", "Listing Deleted!")
    res.redirect("/listings");
}
