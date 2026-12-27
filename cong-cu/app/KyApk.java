// Ghép classes.dex vào gói aapt2 vừa dựng rồi ký (T94). Chạy: java KyApk.java <gói thô> <dex> <kho khóa> <file mật khẩu> <ra>
import com.android.apksig.ApkSigner;
import com.android.apksig.ApkVerifier;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.KeyStore;
import java.security.PrivateKey;
import java.security.cert.X509Certificate;
import java.util.Enumeration;
import java.util.List;
import java.util.zip.ZipEntry;
import java.util.zip.ZipFile;
import java.util.zip.ZipOutputStream;

public class KyApk {
  public static void main(String[] a) throws Exception {
    Path tam = Files.createTempFile("ghep", ".apk");
    try (ZipFile z = new ZipFile(a[0]);
        ZipOutputStream o = new ZipOutputStream(new FileOutputStream(tam.toFile()))) {
      for (Enumeration<? extends ZipEntry> e = z.entries(); e.hasMoreElements(); ) {
        ZipEntry cu = e.nextElement();
        ZipEntry m = new ZipEntry(cu.getName());
        m.setMethod(cu.getMethod());
        m.setTime(315532800000L);
        if (cu.getMethod() == ZipEntry.STORED) {
          m.setSize(cu.getSize());
          m.setCrc(cu.getCrc());
        }
        o.putNextEntry(m);
        z.getInputStream(cu).transferTo(o);
        o.closeEntry();
      }
      ZipEntry d = new ZipEntry("classes.dex");
      d.setTime(315532800000L);
      o.putNextEntry(d);
      Files.copy(Path.of(a[1]), o);
      o.closeEntry();
    }
    char[] mk = Files.readString(Path.of(a[3])).trim().toCharArray();
    KeyStore ks = KeyStore.getInstance("PKCS12");
    try (FileInputStream i = new FileInputStream(a[2])) {
      ks.load(i, mk);
    }
    String ten = ks.aliases().nextElement();
    ApkSigner.SignerConfig c =
        new ApkSigner.SignerConfig.Builder(
                "thu", (PrivateKey) ks.getKey(ten, mk), List.of((X509Certificate) ks.getCertificate(ten)))
            .build();
    File ra = new File(a[4]);
    new ApkSigner.Builder(List.of(c))
        .setInputApk(tam.toFile())
        .setOutputApk(ra)
        .setV1SigningEnabled(true)
        .setV2SigningEnabled(true)
        .setV3SigningEnabled(true)
        .build()
        .sign();
    Files.delete(tam);
    ApkVerifier.Result r = new ApkVerifier.Builder(ra).build().verify();
    System.out.println("ký " + (r.isVerified() ? "đúng" : "SAI " + r.getErrors()) + ", v2 " + r.isVerifiedUsingV2Scheme() + ", v3 " + r.isVerifiedUsingV3Scheme());
    if (!r.isVerified()) {
      System.exit(1);
    }
  }
}
