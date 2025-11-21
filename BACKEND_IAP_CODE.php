<?php
/**
 * Backend Code for iOS In-App Purchase Verification
 * Add this to your Pimcore Controller
 * 
 * This endpoint verifies Apple receipts and processes subscriptions
 * similar to your existing Razorpay verification
 */

/**
 * @Route("/ios-verify-purchase", name="ios_verify_purchase", methods={"POST"})
 */
public function iOSVerifyPurchase(Request $request, Security $security)
{
    $user = $security->getUser();
    if (!$user || !$this->isGranted('ROLE_USER')) {
        return $this->json(['error' => 'User not authenticated'], 401);
    }

    $requestData = json_decode($request->getContent(), true);
    $receiptData = $requestData['receiptData'] ?? null;
    $productId = $requestData['productId'] ?? null;
    $transactionId = $requestData['transactionId'] ?? null;
    $includeAnnualFee = $requestData['includeAnnualFee'] ?? false;

    if (!$receiptData || !$productId) {
        return $this->json(['error' => 'Missing required parameters'], 400);
    }

    // Verify receipt with Apple
    $verificationResult = $this->verifyReceiptWithApple($receiptData, $productId);
    
    if (!$verificationResult['success']) {
        return $this->json(['error' => 'Receipt verification failed: ' . ($verificationResult['error'] ?? 'Unknown error')], 400);
    }

    // Map product ID to plan
    $planMapping = [
        'com.arqonz.arqonzapp.standard' => 'Standard',
        'com.arqonz.arqonzapp.silver' => 'Silver',
        'com.arqonz.arqonzapp.gold' => 'Gold',
        'com.arqonz.arqonzapp.platinum' => 'Platinum',
    ];

    $plan = $planMapping[$productId] ?? null;
    if (!$plan) {
        return $this->json(['error' => 'Invalid product ID'], 400);
    }

    // Check if this transaction was already processed
    $existingOrder = $this->checkExistingTransaction($transactionId);
    if ($existingOrder) {
        return $this->json([
            'success' => true,
            'message' => 'Transaction already processed',
            'plan' => $plan
        ]);
    }

    // Process the subscription (same logic as Razorpay verification)
    $customer = $user;
    $customertype = $customer->getcustomertype();
    $ProProfiles = $customer->getPortfolio();
    $ProProfile = $ProProfiles[0];

    $timeZone = new \DateTimeZone('Asia/Kolkata');
    $currentDate = new \DateTime('now', $timeZone);
    $currentCarbonDate = Carbon::instance($currentDate);

    $PaymentOrder = new PaymentOrder();
    $PaymentOrder->setParent(Service::createFolderByPath('/PaymentOrders'));
    $PaymentOrder->setKey(uniqid());
    $PaymentOrder->setProProfile($ProProfile);
    $PaymentOrder->setTransactionId($transactionId); // Store Apple transaction ID
    $PaymentOrder->setPaymentMethod('Apple IAP'); // Mark as Apple payment

    $currentCreditsPoints = $customer->getCreditPoints();

    // Add credits based on plan (same as Razorpay)
    if ($plan === 'Standard') {
        $customer->setCreditPoints($currentCreditsPoints + 6);
        $customer->setSubscriptionPlan('Standard');
        $PaymentOrder->setSubscriptionPlan('Standard');
    } elseif ($plan === 'Silver') {
        $customer->setCreditPoints($currentCreditsPoints + 18);
        $customer->setSubscriptionPlan('Silver');
        $PaymentOrder->setSubscriptionPlan('Silver');
    } elseif ($plan === 'Gold') {
        $customer->setCreditPoints($currentCreditsPoints + 36);
        $customer->setSubscriptionPlan('Gold');
        $PaymentOrder->setSubscriptionPlan('Gold');
    } elseif ($plan === 'Platinum') {
        $customer->setCreditPoints($currentCreditsPoints + 72);
        $customer->setSubscriptionPlan('Platinum');
        $PaymentOrder->setSubscriptionPlan('Platinum');
    }

    $customer->setSubscriptionStart($currentCarbonDate);

    if ($includeAnnualFee == "true" || $includeAnnualFee === true) {
        $PaymentOrder->setHasAnnualFee("true");
    }

    $PaymentOrder->setOrderDate($currentCarbonDate);
    $PaymentOrder->setPublished(true);
    $PaymentOrder->save();
    $customer->save();

    // Send email with invoice (reuse your existing logic)
    $EmailTemplates = new \Pimcore\Model\DataObject\EmailTemplate\Listing();
    $EmailTemplates->addConditionParam("TemplateName = ?", "SubscriptionSuccessEmail");
    $EmailTemplate = $EmailTemplates->load();
    $EmailTemplate = $EmailTemplate[0];

    $subject = $EmailTemplate->getSubject();
    $htmlContent = $EmailTemplate->getContent();
    $htmlContent = str_replace("[Professional Name]", $customer->getFirstName(), $htmlContent);
    $htmlContent = str_replace("[MyPlan]", $plan, $htmlContent);

    $mail = new \Pimcore\Mail();
    $mail->getHeaders()->addMailboxListHeader('From', ['Arqonz Support <arqonztest@gmail.com>']);
    $mail->to($customer->getEmail());
    $mail->subject($subject);

    // Generate invoice
    $invoiceResponse = $this->generateInvoice($PaymentOrder, $request, $security);
    if ($invoiceResponse->isOk()) {
        $invoiceData = json_decode($invoiceResponse->getContent(), true);
        $invoiceAsset = Asset::getByPath($invoiceData['invoicePath']);
        if ($invoiceAsset) {
            $mail->attach(\Pimcore\Tool\Storage::get('asset')->readStream($invoiceAsset->getFullPath()), 
                        'invoice.pdf', 
                        'application/pdf');
        }
        $htmlContent .= '<p>Please find attached your invoice for this transaction.</p>';
    }
    
    $mail->html($htmlContent);
    $mail->send();

    return $this->json([
        'success' => true,
        'message' => 'Subscription activated successfully',
        'plan' => $plan,
        'credits' => $customer->getCreditPoints()
    ]);
}

/**
 * Verify receipt with Apple's servers
 */
private function verifyReceiptWithApple($receiptData, $productId)
{
    // IMPORTANT: Get your App-Specific Shared Secret from App Store Connect
    // Go to: App Store Connect → Your App → App Information → App-Specific Shared Secret
    $sharedSecret = 'YOUR_APP_SHARED_SECRET_HERE'; // Replace with your actual shared secret
    
    // Try production first
    $url = 'https://buy.itunes.apple.com/verifyReceipt';
    
    $postData = json_encode([
        'receipt-data' => $receiptData,
        'password' => $sharedSecret,
        'exclude-old-transactions' => true
    ]);

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    
    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if ($httpCode !== 200) {
        return ['success' => false, 'error' => 'Apple server error'];
    }

    $result = json_decode($response, true);
    
    // Handle sandbox receipt in production (status 21007)
    if ($result['status'] === 21007) {
        // Retry with sandbox URL
        return $this->verifyReceiptWithAppleSandbox($receiptData, $productId);
    }

    if ($result['status'] !== 0) {
        return ['success' => false, 'error' => 'Invalid receipt', 'status' => $result['status']];
    }

    // Verify the product ID matches
    $latestReceipt = $result['latest_receipt_info'][0] ?? null;
    if (!$latestReceipt || $latestReceipt['product_id'] !== $productId) {
        return ['success' => false, 'error' => 'Product ID mismatch'];
    }

    return [
        'success' => true,
        'transactionId' => $latestReceipt['transaction_id'],
        'originalTransactionId' => $latestReceipt['original_transaction_id']
    ];
}

/**
 * Verify with sandbox (for testing)
 */
private function verifyReceiptWithAppleSandbox($receiptData, $productId)
{
    $url = 'https://sandbox.itunes.apple.com/verifyReceipt';
    $sharedSecret = 'YOUR_APP_SHARED_SECRET_HERE'; // Same as above
    
    $postData = json_encode([
        'receipt-data' => $receiptData,
        'password' => $sharedSecret,
        'exclude-old-transactions' => true
    ]);

    $ch = curl_init($url);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, $postData);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ['Content-Type: application/json']);
    
    $response = curl_exec($ch);
    curl_close($ch);

    $result = json_decode($response, true);
    
    if ($result['status'] !== 0) {
        return ['success' => false, 'error' => 'Invalid receipt'];
    }

    $latestReceipt = $result['latest_receipt_info'][0] ?? null;
    if (!$latestReceipt || $latestReceipt['product_id'] !== $productId) {
        return ['success' => false, 'error' => 'Product ID mismatch'];
    }

    return [
        'success' => true,
        'transactionId' => $latestReceipt['transaction_id'] ?? null,
        'originalTransactionId' => $latestReceipt['original_transaction_id'] ?? null
    ];
}

/**
 * Check if transaction was already processed
 */
private function checkExistingTransaction($transactionId)
{
    // Query your PaymentOrder objects to check if transactionId exists
    // You'll need to add a TransactionId field to your PaymentOrder class if it doesn't exist
    $paymentOrders = new PaymentOrder\Listing();
    $paymentOrders->addConditionParam("TransactionId = ?", $transactionId);
    $orders = $paymentOrders->load();
    
    return !empty($orders);
}




